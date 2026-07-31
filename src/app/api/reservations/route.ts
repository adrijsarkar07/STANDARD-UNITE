import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { getSession } from "@/lib/session";
import { createReservation, cancelReservation, extendReservation } from "@/lib/reservations";

const createSchema = z.object({
  productId: z.number().int().positive(),
  variantId: z.number().int().positive(),
  storeId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(10),
  customerName: z.string().min(1).max(120),
  phone: z.string().max(20).optional(),
  idempotencyKey: z.string().max(96).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    const body = createSchema.parse(await request.json());
    const sessionId = request.headers.get("x-session-id") || `sess-${Date.now()}`;
    const result = await createReservation({
      sessionId,
      userId: session?.id ?? null,
      ...body,
    });
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: err.issues }, { status: 400 });
    }
    console.error("reservation POST:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

const actionSchema = z.object({
  code: z.string().min(1),
  action: z.enum(["cancel", "extend"]),
});

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    const body = actionSchema.parse(await request.json());
    const sessionId = request.headers.get("x-session-id") || `sess-${Date.now()}`;
    const result =
      body.action === "cancel"
        ? await cancelReservation(body.code, sessionId)
        : await extendReservation(body.code, sessionId);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error" }, { status: 400 });
    }
    console.error("reservation PATCH:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
