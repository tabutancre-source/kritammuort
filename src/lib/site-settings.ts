import { cacheLife, cacheTag } from "next/cache";
import type { SiteSettings } from "./artwork-types";
import { shouldUseMockData } from "./artworks";
import { getSql, hasDatabaseUrl } from "./db";
import { MOCK_SITE_SETTINGS } from "./mock-artworks";
import { SITE_CONFIG } from "./site";

export const SITE_SETTINGS_CACHE_TAG = "site-settings";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteTitle: SITE_CONFIG.name,
  tagline: SITE_CONFIG.tagline,
  aboutText: `Ciao! Benvenuta o benvenuto nel mio piccolo angolo di cielo serale.

Disegno con la tavoletta grafica e Krita, per lo più quando fuori la luce diventa viola e in camera resta accesa solo una lampada calda. Mi piacciono i contorni morbidi, le ombre color prugna, le fragole fuori stagione e le creature notturne che non fanno paura a nessuno.

Qui trovi le illustrazioni che scelgo di raccogliere con calma, lontane dalla fretta dei social. Se un disegno ti tiene compagnia anche solo per un minuto, puoi lasciargli un cuoricino o mandarlo a qualcuno a cui vuoi bene.`,
  aboutImageUrl: undefined,
};

interface SiteSettingsRow {
  site_title: string;
  tagline: string;
  about_text: string;
  about_image_url: string | null;
}

function mapRowToSiteSettings(row: SiteSettingsRow): SiteSettings {
  return {
    siteTitle: row.site_title || DEFAULT_SITE_SETTINGS.siteTitle,
    tagline: row.tagline || DEFAULT_SITE_SETTINGS.tagline,
    aboutText: row.about_text || DEFAULT_SITE_SETTINGS.aboutText,
    aboutImageUrl: row.about_image_url ?? undefined,
  };
}

/**
 * Impostazioni pubbliche del sito (cached con 'use cache').
 * Invalidata immediatamente da updateTag('site-settings') in /admin.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("max");
  cacheTag(SITE_SETTINGS_CACHE_TAG);

  if (shouldUseMockData()) {
    return MOCK_SITE_SETTINGS;
  }

  if (!hasDatabaseUrl()) {
    return DEFAULT_SITE_SETTINGS;
  }

  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT site_title, tagline, about_text, about_image_url
      FROM site_settings
      WHERE id = 1
      LIMIT 1
    `) as SiteSettingsRow[];

    return rows[0] ? mapRowToSiteSettings(rows[0]) : DEFAULT_SITE_SETTINGS;
  } catch {
    // Fallback sicuro se la migrazione 002 non è ancora stata eseguita in fase di build
    return DEFAULT_SITE_SETTINGS;
  }
}

/**
 * Lettura fresca per l'area /admin.
 */
export async function getSiteSettingsForAdmin(): Promise<SiteSettings> {
  if (!hasDatabaseUrl()) {
    return DEFAULT_SITE_SETTINGS;
  }

  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT site_title, tagline, about_text, about_image_url
      FROM site_settings
      WHERE id = 1
      LIMIT 1
    `) as SiteSettingsRow[];

    return rows[0] ? mapRowToSiteSettings(rows[0]) : DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
