/**
 * Configurazione centralizzata di identità e URL del sito.
 * Cambiare il nome del sito richiede una sola modifica a `SITE_NAME` qui sotto
 * (in S05 titolo e testi diventeranno modificabili anche da `/admin`).
 */

const SITE_NAME = "Nuvole di Fragola";
const SITE_CATEGORY = "Galleria d'arte digitale";

export const SITE_CONFIG = {
  name: SITE_NAME,
  category: SITE_CATEGORY,
  fullTitle: `${SITE_NAME} — ${SITE_CATEGORY}`,
  tagline:
    "Piccoli mondi disegnati al crepuscolo, tra lune gentili e colori gommosi.",
  description:
    "Disegni digitali nati al crepuscolo con Krita: colori morbidi, lune gentili e piccoli mondi da esplorare.",
  aboutDescription: `Due parole su chi disegna dietro ${SITE_NAME}: Krita, colori crepuscolari e illustrazioni fatte con calma.`,
  artworkFallbackDescription(artworkTitle: string): string {
    return `Illustrazione digitale "${artworkTitle}" dalla galleria ${SITE_NAME}.`;
  },
  artworkShareText(artworkTitle: string): string {
    return `Guarda "${artworkTitle}" su ${SITE_NAME}`;
  },
} as const;

function normalizeSiteUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * Risolve l'URL base per `metadataBase` e anteprime Open Graph:
 * 1. `NEXT_PUBLIC_SITE_URL` (configurata esplicitamente su Vercel o `.env.local`)
 * 2. `VERCEL_PROJECT_PRODUCTION_URL` (variabile di sistema Vercel con il dominio di produzione, senza protocollo)
 * 3. `VERCEL_URL` (URL del singolo deploy di anteprima su Vercel)
 * 4. Fallback sicuro: `http://localhost:3000` in sviluppo, `https://kritammuort.vercel.app` in produzione.
 */
export function getSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ];

  for (const candidate of candidates) {
    if (candidate && candidate.trim().length > 0) {
      try {
        const normalized = normalizeSiteUrl(candidate);
        new URL(normalized);
        return normalized;
      } catch {
        // Passa al candidato successivo se il valore non è un URL valido
      }
    }
  }

  return process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : "https://kritammuort.vercel.app";
}
