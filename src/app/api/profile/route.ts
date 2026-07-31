import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { pool } from "@/db";
import { requireSession } from "@/lib/session";
import { hashPassword, verifyPassword } from "@/lib/security";

export async function GET() {
  try {
    const session = await requireSession();
    const { rows } = await pool.query(
      "SELECT id, email, name, phone, role, avatar_url, created_at FROM users WHERE id = $1",
      [session.id],
    );
    if (rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const u = rows[0];
    return NextResponse.json({
      id: u.id,
      email: u.email,
      name: u.name,
      phone: u.phone,
      role: u.role,
      avatarUrl: u.avatar_url,
      createdAt: u.created_at,
    });
  } catch (err) {
    if ((err as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Profile GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

const updateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  phone: z.string().max(20).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireSession();
    const body = updateSchema.parse(await request.json());

    if (body.newPassword) {
      if (!body.currentPassword) {
        return NextResponse.json({ error: "Current password required" }, { status: 400 });
      }
      const { rows } = await pool.query("SELECT password_hash FROM users WHERE id = $1", [session.id]);
      const valid = await verifyPassword(body.currentPassword, rows[0].password_hash as string);
      if (!valid) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }
      const newHash = await hashPassword(body.newPassword);
      await pool.query("UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2", [newHash, session.id]);
    }

    if (body.name || body.phone !== undefined) {
      const sets: string[] = [];
      const vals: (string | number)[] = [];
      let idx = 1;
      if (body.name) { sets.push(`name = $${idx++}`); vals.push(body.name.trim()); }
      if (body.phone !== undefined) { sets.push(`phone = $${idx++}`); vals.push(body.phone); }
      sets.push("updated_at = NOW()");
      vals.push(session.id);
      await pool.query(`UPDATE users SET ${sets.join(", ")} WHERE id = $${idx}`, vals);
    }

    const { rows } = await pool.query(
      "SELECT id, email, name, phone, role, avatar_url, created_at FROM users WHERE id = $1",
      [session.id],
    );
    const u = rows[0];
    return NextResponse.json({
      id: u.id, email: u.email, name: u.name, phone: u.phone,
      role: u.role, avatarUrl: u.avatar_url, createdAt: u.created_at,
    });
  } catch (err) {
    if ((err as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: err.issues }, { status: 400 });
    }
    console.error("Profile PATCH error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
