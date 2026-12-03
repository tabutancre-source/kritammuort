import { createHmac } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { shouldUseMockData } from "./artworks";
import { getSql, hasDatabaseUrl } from "./db";

export const VISITOR_COOKIE = "kritammuort_visitor";
export const HEARTS_CACHE_TAG = "hearts";
export const VISITOR_COOKIE_TTL_SECONDS = 60 * 60 * 24 * 365 * 2; // 2 anni

export const HEART_RATE_LIMIT_MAX = 30;
export const HEART_RATE_LIMIT_WINDOW_SECONDS = 60;

function getHeartSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET mancante o troppo corta per i cuori.");
  }
  return secret;
}

export function getVisitorCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: VISITOR_COOKIE_TTL_SECONDS,
  };
}

export function isValidVisitorToken(token: string | undefined): token is string {
  return Boolean(token && /^[a-z0-9-]{16,128}$/i.test(token));
}

export function hashVisitorToken(token: string): string {
  return createHmac("sha256", getHeartSecret())
    .update(`visitor:${token}`)
    .digest("hex");
}

/**
 * Conteggi aggregati dei cuori (cached con 'use cache').
 * Invalidata da revalidateTag('hearts', 'max') al toggle.
 */
export async function getHeartCounts(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("max");
  cacheTag(HEARTS_CACHE_TAG);

  if (shouldUseMockData() || !hasDatabaseUrl()) {
    return {};
  }

  const sql = getSql();
  const rows = (await sql`
    SELECT artwork_id::text AS artwork_id, COUNT(*)::int AS count
    FROM hearts
    GROUP BY artwork_id
  `) as Array<{ artwork_id: string; count: number }>;

  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.artwork_id] = Number(row.count);
  }
  return counts;
}

/**
 * Legge i conteggi freschi per una lista specifica di opere (usata solo quando
 * il visitatore ha già il cookie, per coerenza immediata al reload).
 */
export async function getHeartCountsForIds(
  artworkIds: string[]
): Promise<Record<string, number>> {
  if (!hasDatabaseUrl() || artworkIds.length === 0) {
    return {};
  }

  const sql = getSql();
  const rows = (await sql`
    SELECT artwork_id::text AS artwork_id, COUNT(*)::int AS count
    FROM hearts
    WHERE artwork_id = ANY(${artworkIds}::uuid[])
    GROUP BY artwork_id
  `) as Array<{ artwork_id: string; count: number }>;

  const counts: Record<string, number> = {};
  for (const id of artworkIds) {
    counts[id] = 0;
  }
  for (const row of rows) {
    counts[row.artwork_id] = Number(row.count);
  }
  return counts;
}

export async function getVisitorHeartedIds(
  visitorHash: string,
  artworkIds: string[]
): Promise<string[]> {
  if (!hasDatabaseUrl() || artworkIds.length === 0) {
    return [];
  }

  const sql = getSql();
  const rows = (await sql`
    SELECT artwork_id::text AS artwork_id
    FROM hearts
    WHERE visitor_hash = ${visitorHash}
      AND artwork_id = ANY(${artworkIds}::uuid[])
  `) as Array<{ artwork_id: string }>;

  return rows.map((r) => r.artwork_id);
}

/**
 * Rate limit per IP hashato sul toggle cuori (max 30 richieste / 60 secondi).
 */
export async function checkAndIncrementHeartRateLimit(
  ipHash: string
): Promise<boolean> {
  const sql = getSql();
  const windowInterval = `${HEART_RATE_LIMIT_WINDOW_SECONDS} seconds`;

  const rows = (await sql`
    INSERT INTO heart_rate_limits (ip_hash, requests, window_started_at)
    VALUES (${ipHash}, 1, NOW())
    ON CONFLICT (ip_hash) DO UPDATE SET
      requests = CASE
        WHEN heart_rate_limits.window_started_at < NOW() - ${windowInterval}::interval
        THEN 1
        ELSE heart_rate_limits.requests + 1
      END,
      window_started_at = CASE
        WHEN heart_rate_limits.window_started_at < NOW() - ${windowInterval}::interval
        THEN NOW()
        ELSE heart_rate_limits.window_started_at
      END
    RETURNING requests
  `) as Array<{ requests: number }>;

  const count = rows[0]?.requests ?? 1;
  return count <= HEART_RATE_LIMIT_MAX;
}

/**
 * Toggle atomico di un cuore su un'opera pubblicata.
 * Ritorna null se l'opera non esiste o è in bozza.
 */
export async function toggleArtworkHeart(
  artworkId: string,
  visitorHash: string
): Promise<{ hearted: boolean; count: number } | null> {
  const sql = getSql();

  const existingArtwork = (await sql`
    SELECT id
    FROM artworks
    WHERE id = ${artworkId}::uuid
      AND status = 'published'
    LIMIT 1
  `) as Array<{ id: string }>;

  if (existingArtwork.length === 0) {
    return null;
  }

  const deleted = (await sql`
    DELETE FROM hearts
    WHERE artwork_id = ${artworkId}::uuid
      AND visitor_hash = ${visitorHash}
    RETURNING artwork_id
  `) as Array<{ artwork_id: string }>;

  let hearted = false;
  if (deleted.length === 0) {
    await sql`
      INSERT INTO hearts (artwork_id, visitor_hash)
      VALUES (${artworkId}::uuid, ${visitorHash})
      ON CONFLICT (artwork_id, visitor_hash) DO NOTHING
    `;
    hearted = true;
  }

  const countRows = (await sql`
    SELECT COUNT(*)::int AS count
    FROM hearts
    WHERE artwork_id = ${artworkId}::uuid
  `) as Array<{ count: number }>;

  return {
    hearted,
    count: Number(countRows[0]?.count ?? 0),
  };
}
