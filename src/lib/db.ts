import { neon } from "@neondatabase/serverless";

export type NeonSqlClient = ReturnType<typeof neon>;

let cachedClient: NeonSqlClient | null = null;
let cachedUrl: string | null = null;

export function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Restituisce il client SQL serverless di Neon Postgres.
 * Tutte le query usano tagged template parametrizzati (zero concatenazione SQL).
 */
export function getSql(): NeonSqlClient {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL non configurata. Aggiungi la variabile d'ambiente prima di interrogare il database."
    );
  }

  if (!cachedClient || cachedUrl !== url) {
    cachedClient = neon(url);
    cachedUrl = url;
  }

  return cachedClient;
}
