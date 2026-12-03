import { createHmac } from "node:crypto";
import { getSql } from "./db";

export const MAX_LOGIN_ATTEMPTS = 5;
export const LOGIN_WINDOW_MINUTES = 15;

export interface RateLimitStatus {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function extractClientIp(headerStore: Headers): string {
  const forwardedFor = headerStore.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = headerStore.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

/**
 * Trasforma l'IP in un hash HMAC-SHA256 non reversibile usando SESSION_SECRET.
 * Nessun indirizzo IP viene mai salvato in chiaro nel database.
 */
export function hashClientIp(ip: string, domain = "login-ip"): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET mancante per l'hashing dell'IP.");
  }

  return createHmac("sha256", secret).update(`${domain}:${ip}`).digest("hex");
}

export async function checkLoginRateLimit(
  ipHash: string
): Promise<RateLimitStatus> {
  const sql = getSql();
  const rows = (await sql`
    SELECT attempts, window_started_at, locked_until
    FROM login_attempts
    WHERE ip_hash = ${ipHash}
    LIMIT 1
  `) as Array<{
    attempts: number;
    window_started_at: string;
    locked_until: string | null;
  }>;

  const row = rows[0];
  if (!row || !row.locked_until) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const lockedUntilMs = new Date(row.locked_until).getTime();
  const remainingMs = lockedUntilMs - Date.now();
  if (remainingMs > 0) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(remainingMs / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export async function recordFailedLoginAttempt(ipHash: string): Promise<{
  attempts: number;
  locked: boolean;
}> {
  const sql = getSql();
  const windowInterval = `${LOGIN_WINDOW_MINUTES} minutes`;

  const rows = (await sql`
    INSERT INTO login_attempts (ip_hash, attempts, window_started_at, locked_until)
    VALUES (${ipHash}, 1, NOW(), NULL)
    ON CONFLICT (ip_hash) DO UPDATE SET
      attempts = CASE
        WHEN login_attempts.window_started_at < NOW() - ${windowInterval}::interval
          OR (login_attempts.locked_until IS NOT NULL AND login_attempts.locked_until <= NOW())
        THEN 1
        ELSE login_attempts.attempts + 1
      END,
      window_started_at = CASE
        WHEN login_attempts.window_started_at < NOW() - ${windowInterval}::interval
          OR (login_attempts.locked_until IS NOT NULL AND login_attempts.locked_until <= NOW())
        THEN NOW()
        ELSE login_attempts.window_started_at
      END,
      locked_until = CASE
        WHEN (
          CASE
            WHEN login_attempts.window_started_at < NOW() - ${windowInterval}::interval
              OR (login_attempts.locked_until IS NOT NULL AND login_attempts.locked_until <= NOW())
            THEN 1
            ELSE login_attempts.attempts + 1
          END
        ) >= ${MAX_LOGIN_ATTEMPTS}
        THEN NOW() + ${windowInterval}::interval
        ELSE NULL
      END
    RETURNING attempts, locked_until
  `) as Array<{ attempts: number; locked_until: string | null }>;

  const row = rows[0];
  return {
    attempts: row?.attempts ?? 1,
    locked: Boolean(row?.locked_until),
  };
}

export async function clearLoginAttempts(ipHash: string): Promise<void> {
  const sql = getSql();
  await sql`
    DELETE FROM login_attempts
    WHERE ip_hash = ${ipHash}
  `;
}
