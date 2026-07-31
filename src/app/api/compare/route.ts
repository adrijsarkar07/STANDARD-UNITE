import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { pool } from "@/db";
import { getSession } from "@/lib/session";
import { addToComparison, ComparisonError, mintShareLink } from "@/lib/comparison";

const addSchema = z.object({ productId: z.number().int().positive() });

function sessionIdOf(req: NextRequest): string {
  const sid = req.headers.get("x-session-id");
  if (sid) return sid.slice(0, 64);
  // fall back to an anonymous session per request (real session set by client)
  return "anonymous";
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    const body = addSchema.parse(await request.json());
    const result = await addToComparison({
      sessionId: sessionIdOf(request),
      userId: session?.id ?? null,
      productId: body.productId,
    });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: err.issues }, { status: 400 });
    }
    if (err instanceof ComparisonError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("compare POST:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Resolve a shareable set back to its items (website / bot deep-link).
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("t");
    if (!token) return NextResponse.json({ error: "Missing share token" }, { status: 400 });

    const { rows } = await pool.query(
      `SELECT cs.id, cs.item_count, d.name AS department,
              json_agg(json_build_object('productId', ci.product_id)) AS items
       FROM comparison_sets cs
       JOIN comparison_items ci ON ci.comparison_set_id = cs.id
       JOIN departments d ON d.id = cs.department_id
       WHERE cs.share_token = $1 AND cs.share_token_expires_at > NOW()
       GROUP BY cs.id, d.name`,
      [token],
    );
    if (rows.length === 0) return NextResponse.json({ error: "Comparison link expired" }, { status: 410 });

    const set = rows[0];
    const itemsRes = await pool.query(
      `SELECT product_id
       FROM comparison_items
       WHERE comparison_set_id = $1
       ORDER BY sort_order`,
      [set.id],
    );
    set.productIds = (itemsRes.rows as Array<{ product_id: number }>).map((r) => r.product_id);
    delete set.items;
    return NextResponse.json(set);
  } catch (err) {
    console.error("compare GET:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
