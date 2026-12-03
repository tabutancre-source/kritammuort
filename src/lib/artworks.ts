import { cacheLife, cacheTag } from "next/cache";
import type { Artwork, ArtworkStatus } from "./artwork-types";
import { getSql, hasDatabaseUrl } from "./db";
import { getPublishedArtworks as getMockPublishedArtworks } from "./mock-artworks";

export const PLACEHOLDER_ARTWORK_SLUG = "__placeholder__";
export const ARTWORKS_CACHE_TAG = "artworks";

export function artworkCacheTag(slug: string): string {
  return `artwork:${slug}`;
}

export function shouldUseMockData(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.USE_MOCK_DATA === "true"
  );
}

interface ArtworkRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  alt_text: string;
  tags: string[] | null;
  made_on: string | Date | null;
  status: string;
  thumb_url: string;
  display_url: string;
  og_url: string;
  blur_tint: string;
  width: number;
  height: number;
  sort_order: number;
  created_at: string | Date;
  updated_at: string | Date;
}

function toIsoDate(value: string | Date | null): string | undefined {
  if (!value) return undefined;
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}

function toIsoTimestamp(value: string | Date): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return new Date(value).toISOString();
}

function mapRowToArtwork(row: ArtworkRow): Artwork {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description ?? undefined,
    altText: row.alt_text,
    tags: Array.isArray(row.tags) ? row.tags : [],
    madeOn: toIsoDate(row.made_on),
    status: row.status === "published" ? "published" : "draft",
    thumbUrl: row.thumb_url,
    displayUrl: row.display_url,
    ogUrl: row.og_url,
    blurTint: row.blur_tint || "#3B2468",
    width: Number(row.width),
    height: Number(row.height),
    sortOrder: Number(row.sort_order),
    createdAt: toIsoTimestamp(row.created_at),
    updatedAt: toIsoTimestamp(row.updated_at),
  };
}

/**
 * Legge le opere pubblicate per la galleria pubblica (cached con 'use cache').
 * Invalidata subito da updateTag('artworks') su creazione, modifica, cambio stato o eliminazione.
 */
export async function getPublishedArtworks(): Promise<Artwork[]> {
  "use cache";
  cacheLife("max");
  cacheTag(ARTWORKS_CACHE_TAG);

  if (shouldUseMockData()) {
    return getMockPublishedArtworks();
  }

  if (!hasDatabaseUrl()) {
    return [];
  }

  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, slug, title, description, alt_text, tags, made_on, status,
      thumb_url, display_url, og_url, blur_tint, width, height,
      sort_order, created_at, updated_at
    FROM artworks
    WHERE status = 'published'
    ORDER BY sort_order ASC, created_at DESC
  `) as ArtworkRow[];

  return rows.map(mapRowToArtwork);
}

/**
 * Legge una singola opera pubblicata e le sue adiacenti (prev/next).
 * Usa sia cacheTag('artworks') sia cacheTag('artwork:<slug>') così pubblicare,
 * mettere in bozza o eliminare un'opera aggiorna subito anche le frecce prev/next
 * delle opere adiacenti.
 */
export async function getPublishedArtworkWithNeighbors(slug: string): Promise<{
  artwork: Artwork;
  prev: Artwork;
  next: Artwork;
  index: number;
  total: number;
} | null> {
  "use cache";
  cacheLife("max");
  cacheTag(ARTWORKS_CACHE_TAG);
  cacheTag(artworkCacheTag(slug));

  if (!slug || slug === PLACEHOLDER_ARTWORK_SLUG) {
    return null;
  }

  const list = await getPublishedArtworks();
  const index = list.findIndex((item) => item.slug === slug);
  if (index === -1) {
    return null;
  }

  const prev = list[(index - 1 + list.length) % list.length];
  const next = list[(index + 1) % list.length];

  return {
    artwork: list[index],
    prev,
    next,
    index,
    total: list.length,
  };
}

/**
 * Elenco completo (bozze + pubblicate) per l'area /admin.
 * Non usa cache pubblica: sempre fresco dal database.
 */
export async function getAllArtworksForAdmin(): Promise<Artwork[]> {
  if (!hasDatabaseUrl()) {
    return [];
  }

  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, slug, title, description, alt_text, tags, made_on, status,
      thumb_url, display_url, og_url, blur_tint, width, height,
      sort_order, created_at, updated_at
    FROM artworks
    ORDER BY sort_order ASC, created_at DESC
  `) as ArtworkRow[];

  return rows.map(mapRowToArtwork);
}

export async function getArtworkByIdForAdmin(
  id: string
): Promise<Artwork | null> {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, slug, title, description, alt_text, tags, made_on, status,
      thumb_url, display_url, og_url, blur_tint, width, height,
      sort_order, created_at, updated_at
    FROM artworks
    WHERE id = ${id}::uuid
    LIMIT 1
  `) as ArtworkRow[];

  return rows[0] ? mapRowToArtwork(rows[0]) : null;
}

export function slugifyTitle(title: string): string {
  const normalized = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);

  if (!normalized || normalized === PLACEHOLDER_ARTWORK_SLUG) {
    return "opera";
  }
  return normalized;
}

export async function generateUniqueSlug(title: string): Promise<string> {
  const base = slugifyTitle(title);
  const sql = getSql();
  const pattern = `${base}-%`;
  const rows = (await sql`
    SELECT slug
    FROM artworks
    WHERE slug = ${base} OR slug LIKE ${pattern}
  `) as Array<{ slug: string }>;

  const existing = new Set(rows.map((r) => r.slug));
  if (!existing.has(base)) {
    return base;
  }

  let suffix = 2;
  while (existing.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

export function parseTagsInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(",")) {
    const cleaned = part
      .trim()
      .replace(/^#+/, "")
      .replace(/\s+/g, "-")
      .toLowerCase()
      .slice(0, 32);

    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
    }
    if (result.length >= 12) break;
  }

  return result;
}

export function isValidStatus(value: string): value is ArtworkStatus {
  return value === "draft" || value === "published";
}
