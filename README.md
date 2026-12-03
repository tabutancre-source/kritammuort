# Galleria d'arte digitale

Galleria web leggera e mobile-first pensata per raccogliere e mostrare illustrazioni digitali realizzate con Krita, secondo il design system **"Crepuscolo gommoso"** (Next.js App Router, TypeScript, Tailwind CSS).

> Il sito usa temporaneamente un nome segnaposto e disegni dimostrativi non indicizzati sui motori di ricerca (`noindex`), in attesa del collegamento al database e allo storage immagini della Sessione 03.

## Avvio rapido (3 comandi)

Richiede **Node.js 22+**.

```bash
npm install      # 1. Installa le dipendenze
npm run dev      # 2. Avvia il server di sviluppo su http://localhost:3000
npm run build    # 3. Compila la versione pronta per la produzione
```

Controlli aggiuntivi: `npm run lint` e `npm run typecheck`.

## Struttura delle cartelle

```text
src/
├── app/                 # Rotte Next.js App Router (/, /opera/[slug], /chi-sono, metadata, OG, robots)
├── components/          # Componenti UI riutilizzabili (navigazione in vetro, griglia, card, bottoni gel)
└── lib/                 # Configurazione centralizzata del sito (site.ts) e dati dimostrativi (mock-artworks.ts)
```

## Documentazione di progetto

- **[PROJECT.md](./PROJECT.md)** — Visione, scope dei moduli, design system, stato avanzamento e registro decisioni.
- **[DEPLOY.md](./DEPLOY.md)** — Guida semplice in italiano per pubblicare e verificare il sito su Vercel.
