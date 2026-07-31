import { NextResponse } from "next/server";
import { pool } from "@/db";
import { requireSession } from "@/lib/session";
import { loadSignals, buildWardrobe } from "@/lib/recs/engine";

export async function GET() {
  try {
    const session = await requireSession();

    // Rebuild the wardrobe from the recommendation engine so the strategy
    // is always honoured where it runs.
    const signals = await loadSignals(session.id);
    const build = await buildWardrobe(signals);

    return NextResponse.json({ wardrobe: build });
  } catch (err) {
    if ((err as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("wardrobe GET:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Manually group a chosen item into the wardrobe (slot + occasion + reason).
export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const { productId, occasion, slot, reason } = await request.json();
    if (!productId || !occasion || !slot) {
      return NextResponse.json({ error: "productId, occasion, slot required" }, { status: 400 });
    }
    await pool.query(
      `INSERT INTO wardrobe_items (user_id, product_id, occasion, slot, reason)
       VALUES ($1, $2, $3, $4, $5)`,
      [session.id, productId, occasion, slot, reason ?? null],
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("wardrobe POST:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
