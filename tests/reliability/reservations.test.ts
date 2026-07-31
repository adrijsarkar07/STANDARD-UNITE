import { describe, it, expect } from "vitest";
import { pool } from "@/db";
import {
  genPickupCode,
  genCode,
  qrData,
  HOLD_TTL_MINUTES,
  EXTEND_MINUTES,
} from "@/lib/reservations";

describe("reservation & hold integrity", () => {
  it("generates 6-char alphanumeric pickup codes", () => {
    const code = genPickupCode();
    expect(code).toMatch(/^[A-HJ-KM-NP-Z2-9]{6}$/);
    expect(genPickupCode()).not.toBe(genPickupCode());
  });

  it("generates human-readable codes", () => {
    expect(genCode("UM")).toMatch(/^UM-\d{7}$/);
    expect(genCode("FR")).toMatch(/^FR-\d{7}$/);
  });

  it("encodes QR payload with kind, code and store", () => {
    const data = JSON.parse(qrData("reservation", "UM-1234567", 42));
    expect(data.kind).toBe("reservation");
    expect(data.code).toBe("UM-1234567");
    expect(data.storeId).toBe(42);
  });

  it("uses 30-minute hold TTL with 15-minute extension", () => {
    expect(HOLD_TTL_MINUTES).toBe(30);
    expect(EXTEND_MINUTES).toBe(15);
  });

  it("enforces inventory non-negative check constraint", async () => {
    const check = await pool.query(
      `SELECT conname FROM pg_constraint
       WHERE conrelid = 'inventory'::regclass AND conname = 'inventory_quantity_nonneg'`,
    );
    expect(check.rows.length).toBe(1);
  });

  it("prevents double-booking fitting rooms at DB level via partial unique index", async () => {
    const idx = await pool.query(
      `SELECT indexname FROM pg_indexes
       WHERE tablename = 'fitting_room_bookings' AND indexname = 'frb_room_slot_unique'`,
    );
    expect(idx.rows.length).toBe(1);
  });

  it("constrains reservation statuses to locked set", async () => {
    const def = await pool.query(
      `SELECT pg_get_constraintdef(oid) FROM pg_constraint
       WHERE conrelid = 'reservations'::regclass AND conname = 'reservations_status_vals'`,
    );
    expect(def.rows[0].pg_get_constraintdef).toContain("reserved");
    expect(def.rows[0].pg_get_constraintdef).toContain("cancelled");
    expect(def.rows[0].pg_get_constraintdef).toContain("expired");
  });
});
