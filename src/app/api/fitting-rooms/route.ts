import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { pool } from "@/db";
import { getSession } from "@/lib/session";
import { bookFittingRoom, cancelFittingBooking } from "@/lib/fitting-room";

const bookSchema = z.object({
  storeId: z.number().int().positive(),
  slotStart: z.string().datetime(),
  itemCount: z.number().int().min(1).max(5),
  idempotencyKey: z.string().max(96).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    const body = bookSchema.parse(await request.json());
    const sessionId = request.headers.get("x-session-id") || `sess-${Date.now()}`;
    const result = await bookFittingRoom({
      sessionId,
      userId: session?.id ?? null,
      storeId: body.storeId,
      slotStart: new Date(body.slotStart),
      itemCount: body.itemCount,
      idempotencyKey: body.idempotencyKey,
    });
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: err.issues }, { status: 400 });
    }
    console.error("fitting-room POST:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

const cancelSchema = z.object({ code: z.string().min(1) });

export async function DELETE(request: NextRequest) {
  try {
    const body = cancelSchema.parse(await request.json());
    const sessionId = request.headers.get("x-session-id") || `sess-${Date.now()}`;
    const result = await cancelFittingBooking(body.code, sessionId);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error" }, { status: 400 });
    }
    console.error("fitting-room DELETE:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// List available fitting-room slots for a store over the next 7 days.
export async function GET(request: NextRequest) {
  try {
    const storeId = Number(request.nextUrl.searchParams.get("storeId"));
    if (!storeId) return NextResponse.json({ error: "storeId required" }, { status: 400 });

    const { rows } = await pool.query(
      `SELECT fr.id, fr.number
       FROM fitting_rooms fr
       WHERE fr.store_id = $1 AND fr.is_active = true`,
      [storeId],
    );
    return NextResponse.json({ rooms: rows });
  } catch (err) {
    console.error("fitting-room GET:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
