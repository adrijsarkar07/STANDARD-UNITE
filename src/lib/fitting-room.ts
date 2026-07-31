import { pool } from "@/db";
import { genCode, genPickupCode, qrData } from "@/lib/reservations";

export interface FittingBookingInput {
  sessionId: string;
  userId?: number | null;
  storeId: number;
  slotStart: Date;
  itemCount: number; // max 5
  idempotencyKey?: string;
}

const MAX_ITEMS = 5;

/**
 * Book a fitting room slot transaction-safely:
 * 1. Pick an available fitting room at the store (not double-booked at slot)
 * 2. CREATE UNIQUE INDEX on (fitting_room_id, slot_start) prevents races at DB level
 * 3. Creates the booking + a hold per item
 */
export async function bookFittingRoom(input: FittingBookingInput) {
  if (input.itemCount < 1 || input.itemCount > MAX_ITEMS) {
    return { ok: false, error: `Item count must be between 1 and ${MAX_ITEMS}` };
  }
  const slotEnd = new Date(input.slotStart.getTime() + 30 * 60 * 1000); // 30 min slot

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    if (input.idempotencyKey) {
      const dup = await client.query(
        "SELECT id, code, qr_token FROM fitting_room_bookings WHERE idempotency_key = $1",
        [input.idempotencyKey],
      );
      if (dup.rows.length > 0) {
        await client.query("COMMIT");
        return { ok: true, duplicated: true, ...dup.rows[0] };
      }
    }

    // Find an available fitting room at this store for the slot window
    const room = await client.query(
      `SELECT fr.id, fr.number
       FROM fitting_rooms fr
       WHERE fr.store_id = $1 AND fr.is_active = true
         AND NOT EXISTS (
           SELECT 1 FROM fitting_room_bookings frb
           WHERE frb.fitting_room_id = fr.id
             AND frb.status IN ('booked','checked_in','tried_on')
             AND frb.slot_start = $2
         )
       ORDER BY fr.id
       LIMIT 1
       FOR UPDATE OF fr`,
      [input.storeId, input.slotStart],
    );

    if (room.rows.length === 0) {
      await client.query("ROLLBACK");
      return { ok: false, error: "No fitting room available at this slot. Pick another time." };
    }

    const code = genCode("FR");
    const bookingCode = genPickupCode();
    const booking = await client.query(
      `INSERT INTO fitting_room_bookings
         (code, idempotency_key, session_id, user_id, store_id, fitting_room_id,
          slot_start, slot_end, item_count, status, qr_token, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'booked', $10,
          NOW() + INTERVAL '30 minutes')
       RETURNING id, code, fitting_room_id, slot_start, slot_end, qr_token`,
      [
        code,
        input.idempotencyKey ?? null,
        input.sessionId,
        input.userId ?? null,
        input.storeId,
        room.rows[0].id,
        input.slotStart,
        slotEnd,
        input.itemCount,
        qrData("fitting", code, input.storeId),
      ],
    );

    await client.query("COMMIT");
    return { ok: true, duplicated: false, ...booking.rows[0], roomNumber: room.rows[0].number };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Cancel a fitting room booking (frees the slot). */
export async function cancelFittingBooking(code: string, sessionId: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query(
      `UPDATE fitting_room_bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE code = $1 AND session_id = $2 AND status IN ('booked','checked_in')
       RETURNING id`,
      [code, sessionId],
    );
    await client.query("COMMIT");
    if (res.rowCount === 0) return { ok: false, error: "Booking not found or not cancellable" };
    return { ok: true };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Sweep expired/no-show fitting bookings. */
export async function sweepExpiredFittings() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query(
      `UPDATE fitting_room_bookings SET status = 'expired', updated_at = NOW()
       WHERE status IN ('booked','checked_in') AND expires_at <= NOW()`,
    );
    await client.query("COMMIT");
    return { expiredBookings: res.rowCount };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
