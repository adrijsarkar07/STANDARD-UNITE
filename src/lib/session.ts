import { cookies } from "next/headers";
import { pool } from "@/db";
import { generateToken } from "@/lib/security";

const SESSION_COOKIE = "um_session";
const SESSION_TTL_HOURS = 24;

export interface SessionUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

export async function createSession(
  userId: number,
  ip?: string,
  userAgent?: string,
): Promise<string> {
  const token = generateToken(64);
  await pool.query(
    `INSERT INTO auth_sessions (token, user_id, ip, user_agent, expires_at)
     VALUES ($1, $2, $3, $4, NOW() + INTERVAL '${SESSION_TTL_HOURS} hours')`,
    [token, userId, ip || null, userAgent || null],
  );

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_HOURS * 3600,
  });

  return token;
}

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const { rows } = await pool.query(
    `SELECT u.id, u.email, u.name, u.role
     FROM auth_sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token = $1 AND s.expires_at > NOW()`,
    [token],
  );

  if (rows.length === 0) return null;
  return rows[0] as SessionUser;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await pool.query("DELETE FROM auth_sessions WHERE token = $1", [token]);
  }
  jar.delete(SESSION_COOKIE);
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requireRole(
  ...roles: string[]
): Promise<SessionUser> {
  const session = await requireSession();
  if (!roles.includes(session.role)) throw new Error("FORBIDDEN");
  return session;
}
