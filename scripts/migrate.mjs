import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.resolve(__dirname, "..", "db", "migrations");

/**
 * Divide un file SQL semplice in singoli statement eseguibili via HTTP serverless,
 * ignorando commenti di riga (`-- ...`) e blocchi vuoti.
 */
function splitSqlStatements(sqlText) {
  const withoutLineComments = sqlText
    .split(/\r?\n/)
    .map((line) => (line.trimStart().startsWith("--") ? "" : line))
    .join("\n");

  return withoutLineComments
    .split(";")
    .map((stmt) => stmt.trim())
    .filter((stmt) => stmt.length > 0);
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.error(
      "Errore: variabile DATABASE_URL mancante. Verifica .env.local prima di eseguire npm run db:migrate."
    );
    process.exit(1);
  }

  const sql = neon(databaseUrl);

  await sql`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  const appliedRows = await sql`
    SELECT filename FROM schema_migrations ORDER BY filename ASC
  `;
  const applied = new Set(appliedRows.map((row) => String(row.filename)));

  const files = (await readdir(migrationsDir))
    .filter((name) => /^\d+_.+\.sql$/i.test(name))
    .sort((a, b) => a.localeCompare(b));

  if (files.length === 0) {
    console.log("Nessuna migrazione trovata in db/migrations.");
    return;
  }

  let appliedCount = 0;

  for (const filename of files) {
    if (applied.has(filename)) {
      console.log(`[skip] ${filename} (già applicata)`);
      continue;
    }

    const fullPath = path.join(migrationsDir, filename);
    const content = await readFile(fullPath, "utf8");
    const statements = splitSqlStatements(content);

    if (statements.length === 0) {
      console.log(`[skip] ${filename} (vuota)`);
      continue;
    }

    const queries = statements.map((stmt) => sql.query(stmt));
    queries.push(
      sql`INSERT INTO schema_migrations (filename) VALUES (${filename})`
    );

    await sql.transaction(queries);
    appliedCount += 1;
    console.log(`[ok]   ${filename} applicata (${statements.length} istruzioni)`);
  }

  if (appliedCount === 0) {
    console.log("Database già aggiornato: nessuna nuova migrazione da applicare.");
  } else {
    console.log(`Completato: ${appliedCount} migrazione/i applicata/e.`);
  }
}

main().catch((err) => {
  console.error("Migrazione fallita:", err instanceof Error ? err.message : err);
  process.exit(1);
});
