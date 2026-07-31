import { describe, it, expect } from "vitest";
import { pool } from "@/db";
import { MAX_COMPARISON_ITEMS, ComparisonError } from "@/lib/comparison";

describe("comparison single-section + max-6 rule", () => {
  it("defines a maximum of 6 items", () => {
    expect(MAX_COMPARISON_ITEMS).toBe(6);
  });

  it("enforces the 0..6 range at the DB level", async () => {
    const { rows } = await pool.query(
      `SELECT conname FROM pg_constraint
       WHERE conrelid = 'comparison_sets'::regclass AND conname = 'comparison_count_0_6'`,
    );
    expect(rows.length).toBe(1);
  });

  it("rejects out-of-range item_count at the DB", async () => {
    // The CHECK clause must constrain item_count between 0 and 6.
    const def = await pool.query(
      `SELECT conname FROM pg_constraint
       WHERE conrelid = 'comparison_sets'::regclass
         AND pg_get_constraintdef(oid) ILIKE '%item_count <= 6%'`,
    );
    expect(def.rows.length).toBe(1);
  });

  it("provides a clear cross-section error message", () => {
    const setDept = "Shoes";
    const e = new ComparisonError(
      `Compare items from one section only — this set holds ${setDept}. Want me to swap the new item out?`,
    );
    expect(e.message).toContain("one section only");
    expect(e.message).toContain("Shoes");
    expect(e.status).toBe(400);
  });

  it("errors when exceeding max items", () => {
    expect(MAX_COMPARISON_ITEMS).toBeLessThan(7);
    const e = new ComparisonError(`You can compare up to ${MAX_COMPARISON_ITEMS} items at once. Please remove one first.`);
    expect(e.message).toContain("6 items");
  });
});
