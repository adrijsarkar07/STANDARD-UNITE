import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { pool } from "@/db";
import { hashPassword } from "@/lib/security";
import { createSession } from "@/lib/session";
import { checkRateLimit, rateLimitKey } from "@/lib/rate-limit";

const registerSchema = z.object({
  email: z.string().email().max(254),
  name: z.string().min(1).max(120),
  password: z.string().min(8).max(128),
  phone: z.string().max(20).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    const { allowed } = await checkRateLimit("auth-register", rateLimitKey("auth-register", ip));
    if (!allowed) {
      return NextResponse.json({ error: "Too many registration attempts" }, { status: 429 });
    }

    const body = registerSchema.parse(await request.json());

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [body.email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const passwordHash = await hashPassword(body.password);

    const { rows } = await pool.query(
      `INSERT INTO users (email, name, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'customer') RETURNING id, email, name, role`,
      [body.email.toLowerCase(), body.name.trim(), body.phone || null, passwordHash],
    );

    const user = rows[0];
    const token = await createSession(user.id, ip, request.headers.get("user-agent") ?? undefined);

    return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role }, token }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: err.issues }, { status: 400 });
    }
    console.error("Register error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
