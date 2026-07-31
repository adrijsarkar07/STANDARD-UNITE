import { describe, it, expect } from "vitest";
import { pool } from "@/db";

// Verifies the transaction-safety CHECK constraints actually exist in the DB
// (applied in drizzle/migrations/0006_security_constraints.sql).
describe("domain check constraints", () => {
  const required = [
    ["inventory", "inventory_quantity_nonneg"],
    ["inventory_holds", "holds_quantity_pos"],
    ["reservations", "reservations_quantity_pos"],
    ["reservations", "reservations_status_vals"],
    ["payments", "payments_amount_pos"],
    ["payments", "payments_status_vals"],
    ["order_items", "oitems_quantity_pos"],
    ["comparison_sets", "comparison_count_0_6"],
    ["fitting_room_bookings", "frb_slot_ordering"],
    ["fitting_room_bookings", "frb_status_vals"],
  ];

  for (const [table, conname] of required) {
    it(`enforces ${conname} on ${table}`, async () => {
      const { rows } = await pool.query(
        `SELECT 1 FROM pg_constraint
         WHERE conrelid = $1::regclass AND conname = $2`,
        [table, conname],
      );
      expect(rows.length, `${table}.${conname} missing`).toBe(1);
    });
  }

  it("prevents overselling via inventory quantity >= 0 constraint", async () => {
    const check = await pool.query(
      `SELECT pg_get_constraintdef(oid) FROM pg_constraint
       WHERE conrelid = 'inventory'::regclass AND conname = 'inventory_quantity_nonneg'`,
    );
    expect(check.rows[0].pg_get_constraintdef).toContain("quantity >= 0");
  });
});
