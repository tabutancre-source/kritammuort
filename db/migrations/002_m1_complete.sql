-- Sessione 04: cuori reali, impostazioni sito modificabili e rate limit cuori
-- Conforme a PROJECT.md §6 e compatibile con scripts/migrate.mjs

CREATE TABLE IF NOT EXISTS hearts (
  artwork_id UUID NOT NULL REFERENCES artworks(id) ON DELETE CASCADE,
  visitor_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (artwork_id, visitor_hash)
);

CREATE INDEX IF NOT EXISTS idx_hearts_artwork_id
  ON hearts (artwork_id);

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  site_title TEXT NOT NULL,
  tagline TEXT NOT NULL,
  about_text TEXT NOT NULL,
  about_image_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO site_settings (id, site_title, tagline, about_text, about_image_url)
VALUES (
  1,
  'Nuvole di Fragola',
  'Piccoli mondi disegnati al crepuscolo, tra lune gentili e colori gommosi.',
  E'Ciao! Benvenuta o benvenuto nel mio piccolo angolo di cielo serale.\n\nDisegno con la tavoletta grafica e Krita, per lo più quando fuori la luce diventa viola e in camera resta accesa solo una lampada calda. Mi piacciono i contorni morbidi, le ombre color prugna, le fragole fuori stagione e le creature notturne che non fanno paura a nessuno.\n\nQui trovi le illustrazioni che scelgo di raccogliere con calma, lontane dalla fretta dei social. Se un disegno ti tiene compagnia anche solo per un minuto, puoi lasciargli un cuoricino o mandarlo a qualcuno a cui vuoi bene.',
  NULL
)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS heart_rate_limits (
  ip_hash TEXT PRIMARY KEY,
  requests INTEGER NOT NULL DEFAULT 0,
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
