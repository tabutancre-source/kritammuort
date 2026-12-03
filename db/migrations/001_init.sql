-- Sessione 03: schema iniziale per opere e protezione login admin
-- Conforme a PROJECT.md §6 (og_url incluso, nessun heart_count)

CREATE TABLE IF NOT EXISTS artworks (
  id UUID PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  alt_text TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  made_on DATE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  thumb_url TEXT NOT NULL,
  display_url TEXT NOT NULL,
  og_url TEXT NOT NULL,
  blur_tint TEXT NOT NULL DEFAULT '#3B2468',
  width INTEGER NOT NULL CHECK (width > 0),
  height INTEGER NOT NULL CHECK (height > 0),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_artworks_published_order
  ON artworks (sort_order ASC, created_at DESC)
  WHERE status = 'published';

CREATE TABLE IF NOT EXISTS login_attempts (
  ip_hash TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_until TIMESTAMPTZ
);
