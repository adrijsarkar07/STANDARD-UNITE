import { pool } from "@/db";

interface RateLimitConfig {
  maxHits: number;
  windowMinutes: number;
}

const LIMITS: Record<string, RateLimitConfig> = {
  "auth-login": { maxHits: 10, windowMinutes: 15 },
  "auth-register": { maxHits: 5, windowMinutes: 60 },
  "chat-stream": { maxHits: 30, windowMinutes: 1 },
  "agent-action": { maxHits: 60, windowMinutes: 1 },
  checkout: { maxHits: 10, windowMinutes: 5 },
  reservation: { maxHits: 20, windowMinutes: 5 },
  "whatsapp-webhook": { maxHits: 120, windowMinutes: 1 },
};

export async function checkRateLimit(
  scope: string,
  key: string,
): Promise<{ allowed: boolean; remaining: number }> {
  const config = LIMITS[scope];
  if (!config) return { allowed: true, remaining: 999 };

  // Upsert: increment hits if window still active, else reset
  const { rows } = await pool.query(
    `INSERT INTO rate_limits (key, scope, hits, window_start)
     VALUES ($1, $2, 1, NOW())
     ON CONFLICT (key, scope) DO UPDATE
     SET hits = CASE
       WHEN rate_limits.window_start + INTERVAL '${config.windowMinutes} minutes' > NOW()
       THEN rate_limits.hits + 1
       ELSE 1
     END,
     window_start = CASE
       WHEN rate_limits.window_start + INTERVAL '${config.windowMinutes} minutes' > NOW()
       THEN rate_limits.window_start
       ELSE NOW()
     END
     RETURNING hits`,
    [key, scope],
  );

  const hits = rows[0]?.hits ?? 1;
  const remaining = Math.max(0, config.maxHits - hits);
  return { allowed: hits <= config.maxHits, remaining };
}

export function rateLimitKey(scope: string, ...parts: string[]): string {
  return [scope, ...parts.filter(Boolean)].join(":");
}
