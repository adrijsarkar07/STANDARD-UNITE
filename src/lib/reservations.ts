import { pool } from "@/db";
import { getSession } from "@/lib/session";
import crypto from "node:crypto";

export const HOLD_TTL_MINUTES = 30;
export const EXTEND_MINUTES = 15;
export const FITTING_SLOT_MINUTES = 15;

/** Generate a 6-char alphanumeric pickup code (no ambiguous chars). */
export function genPickupCode(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[crypto.randomInt(0, chars.length)];
  return out;
}

/** Generate a human-friendly reservation/booking code. */
export function genCode(prefix: string): string {
  return `${prefix}-${crypto.randomInt(10000, 99999)}${crypto.randomInt(10, 99)}`;
}

/** QR data payload encoded for the kiosk screen. */
export function qrData(kind: "reservation" | "fitting", code: string, storeId: number): string {
  return JSON.stringify({ kind, code, storeId, t: Date.now() });
}

export interface ReserveInput {
  sessionId: string;
  userId?: number | null;
  productId: number;
  variantId: number;
  storeId: number;
  quantity: number;
  customerName: string;
  phone?: string;
  idempotencyKey?: string;
}

/**
 * Create a reservation transaction-safely:
 * 1. SELECT ... FOR UPDATE on the inventory row (prevents overselling)
 * 2. Check sufficient stock
 * 3. Decrement inventory + create hold + create reservation in one transaction
 * 4. Idempotent via unique idempotency key
 */
export async function createReservation(input: ReserveInput) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Idempotency check first (cheap, no lock needed)
    if (input.idempotencyKey) {
      const dup = await client.query(
        "SELECT id, code, pickup_code FROM reservations WHERE idempotency_key = $1",
        [input.idempotencyKey],
      );
      if (dup.rows.length > 0) {
        await client.query("COMMIT");
        return { ok: true, duplicated: true, ...dup.rows[0] };
      }
    }

    // Row lock the inventory — THE overselling guard
    const inv = await client.query(
      `SELECT id, quantity FROM inventory
       WHERE variant_id = $1 AND store_id = $2
       FOR UPDATE`,
      [input.variantId, input.storeId],
    );
    if (inv.rows.length === 0) {
      await client.query("ROLLBACK");
      return { ok: false, error: "Item not stocked at this store" };
    }
    const available = Number(inv.rows[0].quantity);
    if (available < input.quantity) {
      await client.query("ROLLBACK");
      return { ok: false, error: `Only ${available} units available at this store` };
    }

    // Decrement inventory
    await client.query(
      `UPDATE inventory SET quantity = quantity - $1, updated_at = NOW()
       WHERE id = $2`,
      [input.quantity, inv.rows[0].id],
    );

    // Create hold
    const hold = await client.query(
      `INSERT INTO inventory_holds
         (session_id, user_id, product_id, variant_id, store_id, quantity,
          status, reason, idempotency_key, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'active', 'reservation',
          $7, NOW() + INTERVAL '${HOLD_TTL_MINUTES} minutes')
       RETURNING id`,
      [
        input.sessionId,
        input.userId ?? null,
        input.productId,
        input.variantId,
        input.storeId,
        input.quantity,
        input.idempotencyKey ? `res:${input.idempotencyKey}` : null,
      ],
    );

    // Create reservation
    const code = genCode("UM");
    const pickupCode = genPickupCode();
    const res = await client.query(
      `INSERT INTO reservations
         (code, idempotency_key, pickup_code, session_id, user_id, hold_id,
          product_id, variant_id, store_id, quantity, customer_name, phone,
          pickup_by, expires_at, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
          NOW() + INTERVAL '${HOLD_TTL_MINUTES} minutes',
          NOW() + INTERVAL '${HOLD_TTL_MINUTES} minutes', 'reserved', NOW(), NOW())
       RETURNING id, code, pickup_code, expires_at, status`,
      [
        code,
        input.idempotencyKey ?? null,
        pickupCode,
        input.sessionId,
        input.userId ?? null,
        hold.rows[0].id,
        input.productId,
        input.variantId,
        input.storeId,
        input.quantity,
        input.customerName,
        input.phone ?? null,
      ],
    );

    await client.query("COMMIT");
    return { ok: true, duplicated: false, ...res.rows[0] };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Cancel a reservation: restore inventory + release hold atomically. */
export async function cancelReservation(code: string, sessionId: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query(
      `SELECT id, hold_id, variant_id, store_id, quantity, status
       FROM reservations WHERE code = $1 AND session_id = $2
       FOR UPDATE`,
      [code, sessionId],
    );
    if (res.rows.length === 0) {
      await client.query("ROLLBACK");
      return { ok: false, error: "Reservation not found" };
    }
    const r = res.rows[0];
    if (r.status !== "reserved") {
      await client.query("ROLLBACK");
      return { ok: false, error: `Reservation already ${r.status}` };
    }

    // Restore stock (only if a hold exists)
    if (r.hold_id) {
      await client.query(
        `UPDATE inventory i SET quantity = i.quantity + $1, updated_at = NOW()
         FROM inventory_holds h
         WHERE h.id = $2 AND i.variant_id = h.variant_id AND i.store_id = h.store_id`,
        [r.quantity, r.hold_id],
      );
      await client.query(
        `UPDATE inventory_holds SET status = 'released', released_at = NOW(), updated_at = NOW()
         WHERE id = $1`,
        [r.hold_id],
      );
    }
    await client.query(
      `UPDATE reservations SET status = 'cancelled', cancelled_reason = 'user_cancelled',
         updated_at = NOW()
       WHERE id = $1`,
      [r.id],
    );
    await client.query("COMMIT");
    return { ok: true };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Extend a reservation once by +15 minutes (hold + expiry). */
export async function extendReservation(code: string, sessionId: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query(
      `SELECT id, hold_id, status, expires_at FROM reservations
       WHERE code = $1 AND session_id = $2 FOR UPDATE`,
      [code, sessionId],
    );
    if (res.rows.length === 0) {
      await client.query("ROLLBACK");
      return { ok: false, error: "Reservation not found" };
    }
    const r = res.rows[0];
    if (r.status !== "reserved") {
      await client.query("ROLLBACK");
      return { ok: false, error: `Reservation already ${r.status}` };
    }
    if (r.hold_id) {
      await client.query(
        `UPDATE inventory_holds SET expires_at = expires_at + INTERVAL '${EXTEND_MINUTES} minutes', updated_at = NOW()
         WHERE id = $1 AND expires_at > NOW()`,
        [r.hold_id],
      );
    }
    await client.query(
      `UPDATE reservations SET expires_at = expires_at + INTERVAL '${EXTEND_MINUTES} minutes', updated_at = NOW()
       WHERE id = $1`,
      [r.id],
    );
    await client.query("COMMIT");
    return { ok: true, extendedTo: (await client.query("SELECT expires_at FROM reservations WHERE id = $1", [r.id])).rows[0].expires_at };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Background sweep: expire holds/reservations past their expiry. */
export async function sweepExpired() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Release expired holds and restore stock
    const expiredHolds = await client.query(
      `UPDATE inventory_holds h
       SET status = 'expired', released_at = NOW(), updated_at = NOW()
       FROM reservations r
       WHERE h.id = r.hold_id AND h.status = 'active' AND r.status = 'reserved' AND r.expires_at <= NOW()
       RETURNING h.id, h.variant_id, h.store_id, h.quantity`,
    );
    for (const h of expiredHolds.rows) {
      await client.query(
        `UPDATE inventory SET quantity = quantity + $1, updated_at = NOW()
         WHERE variant_id = $2 AND store_id = $3`,
        [h.quantity, h.variant_id, h.store_id],
      );
    }

    const res = await client.query(
      `UPDATE reservations SET status = 'expired', updated_at = NOW()
       WHERE status = 'reserved' AND expires_at <= NOW()`,
    );
    await client.query("COMMIT");
    return { expiredHolds: expiredHolds.rowCount, expiredReservations: res.rowCount };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
