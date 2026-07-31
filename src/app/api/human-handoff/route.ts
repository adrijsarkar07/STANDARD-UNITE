import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { pool } from "@/db";
import { getSession } from "@/lib/session";

const handoffSchema = z.object({
  sessionId: z.string().min(1).max(64),
  city: z.string().max(80).optional(),
  storeName: z.string().max(200).optional(),
  lastMessage: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    const body = handoffSchema.parse(await request.json());

    // Record human handoff request in audit_events for audit logging (L3, H3)
    await pool.query(
      `INSERT INTO audit_events (actor, action, resource, details, ip, created_at)
       VALUES ($1, 'human_escalation', 'conversation', $2, $3, NOW())`,
      [
        session?.name || "anonymous",
        JSON.stringify({
          sessionId: body.sessionId,
          city: body.city || "Indore",
          storeName: body.storeName || "Zudio, Phoenix Citadel Indore",
          lastMessage: body.lastMessage || "Requested human associate assistance",
        }),
        request.headers.get("x-forwarded-for") || "unknown",
      ]
    );

    // Update conversation channel to human mode if exists
    if (body.sessionId) {
      await pool.query(
        `UPDATE conversations
         SET title = 'Human Session — Priya', last_message_at = NOW()
         WHERE session_id = $1`,
        [body.sessionId]
      );
    }

    return NextResponse.json({
      ok: true,
      queuePosition: 1,
      estWaitTime: "2 mins",
      associate: {
        name: "Priya Sharma",
        role: "Senior Store Associate",
        store: body.storeName || "Zudio, Phoenix Citadel Indore",
        avatarUrl: "👩‍💼"
      }
    }, { status: 200 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error" }, { status: 400 });
    }
    console.error("api/human-handoff POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
