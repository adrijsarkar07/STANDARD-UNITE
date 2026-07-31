import { pool } from "@/db";
import { hmacSign } from "@/lib/security";
import { getEnv } from "@/lib/env";

export const MAX_COMPARISON_ITEMS = 6;
const SHARE_TTL_HOURS = 72;

/**
 * Comparison service enforcing the STRICT single-section + max-6 rule.
 * The database also enforces 0..6 via CHECK (comparison_count_0_6); this
 * layer adds the department-consistency check and app-level error messages.
 */
export class ComparisonError extends Error {
  status = 400;
  constructor(message: string) {
    super(message);
    this.name = "ComparisonError";
  }
}

/** Resolve a comparison set for a session+user across all channels. */
async function getOrCreateSet(sessionId: string, userId: number | null) {
  const { rows } = await pool.query(
    `SELECT id FROM comparison_sets WHERE session_id = $1 ORDER BY id DESC LIMIT 1`,
    [sessionId],
  );
  if (rows.length > 0) return rows[0].id as number;

  // Create set lazily; department bound on first insert below.
  const created = await pool.query(
    `INSERT INTO comparison_sets (session_id, user_id) VALUES ($1, $2) RETURNING id`,
    [sessionId, userId],
  );
  return created.rows[0].id as number;
}

async function getProductDepartment(productId: number): Promise<number> {
  const { rows } = await pool.query(
    "SELECT department_id FROM products WHERE id = $1",
    [productId],
  );
  if (rows.length === 0) throw new ComparisonError("Product not found");
  return rows[0].department_id as number;
}

export async function addToComparison(ctx: {
  sessionId: string;
  userId?: number | null;
  productId: number;
}): Promise<{ set: { id: number; itemCount: number; departmentId: number | null } }> {
  const set = await getOrCreateSet(ctx.sessionId, ctx.userId ?? null);
  const deptId = await getProductDepartment(ctx.productId);

  // Bind department on first item; enforce consistency after that.
  const setRow = await pool.query("SELECT department_id, item_count FROM comparison_sets WHERE id = $1", [set]);
  const currentDept = setRow.rows[0]?.department_id as number | null;
  const currentCount = Number(setRow.rows[0]?.item_count ?? 0);

  if (currentDept !== null && currentDept !== deptId) {
    const target = await pool.query("SELECT name FROM departments WHERE id = $1", [currentDept]);
    throw new ComparisonError(
      `Compare items from one section only — this set holds ${target.rows[0]?.name ?? "another section"}. Want me to swap the new item out?`,
    );
  }
  if (currentCount >= MAX_COMPARISON_ITEMS) {
    throw new ComparisonError(`You can compare up to ${MAX_COMPARISON_ITEMS} items at once. Please remove one first.`);
  }

  const tx = await pool.connect();
  try {
    await tx.query("BEGIN");
    await tx.query(
      `INSERT INTO comparison_sets (id, session_id, user_id, department_id, item_count)
       VALUES ($1, $2, $3, $4, 1)
       ON CONFLICT (session_id, department_id) DO NOTHING`,
      [set, ctx.sessionId, ctx.userId ?? null, deptId],
    )
      .catch(() => {
        // If the (session, department) conflict fired because the set exists
        // under another department, re-apply the department.
        return tx.query(
          `UPDATE comparison_sets SET department_id = $2, updated_at = NOW()
           WHERE id = $1 AND department_id IS NULL`,
          [set, deptId],
        );
      });

    await tx.query(
      `INSERT INTO comparison_items (comparison_set_id, product_id, sort_order)
       VALUES ($1, $2, (SELECT COALESCE(MAX(sort_order),0)+1 FROM comparison_items WHERE comparison_set_id = $1))
       ON CONFLICT (comparison_set_id, product_id) DO NOTHING`,
      [set, ctx.productId],
    );

    const updated = await tx.query(
      `UPDATE comparison_sets
       SET item_count = (SELECT COUNT(*) FROM comparison_items WHERE comparison_set_id = $1),
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, item_count, department_id`,
      [set],
    );

    await tx.query("COMMIT");
    const row = updated.rows[0];
    return { set: { id: row.id, itemCount: Number(row.item_count), departmentId: row.department_id } };
  } catch (e) {
    await tx.query("ROLLBACK");
    throw e;
  } finally {
    tx.release();
  }
}

/** Mint a short-lived signed share link (persists comparison across channels). */
export async function mintShareLink(setId: number, sessionId: string): Promise<string> {
  const { rows } = await pool.query(
    `UPDATE comparison_sets
     SET share_token = $3, share_token_expires_at = NOW() + INTERVAL '${SHARE_TTL_HOURS} hours'
     WHERE id = $1 AND session_id = $2
     RETURNING share_token`,
    [setId, sessionId, hmacSign(`${setId}:${sessionId}:${Date.now()}`, getEnv().SESSION_SECRET)],
  );
  if (rows.length === 0) throw new ComparisonError("Comparison set not found");
  return rows[0].share_token as string;
}

/** Resolve a share token back to a set (website or bot deep link). */
export function makeCompareUrl(token: string): string {
  return `${getEnv().NEXT_PUBLIC_APP_URL}/compare?t=${encodeURIComponent(token)}`;
}
