# DEPLOY.md — Come pubblicare e mantenere il sito su Vercel

Il primo collegamento tra GitHub e Vercel è già attivo su **https://kritammuort.vercel.app**. Questa guida spiega in modo semplice come funziona ogni aggiornamento.

## 1. Come funziona il deploy automatico
- Il ramo principale su GitHub si chiama **`main`**.
- Ogni volta che nuove modifiche vengono inviate (`push`) su `main`, Vercel se ne accorge da solo, ricostruisce il sito in circa 1 minuto e aggiorna l'indirizzo pubblico senza che tu debba premere nulla.

## 2. Impostazioni da non toccare su Vercel
- Lascia invariate le impostazioni di **Build & Development Settings**: Vercel riconosce da solo il framework **Next.js**, i comandi di compilazione e la versione di Node.js (`22.x`).

## 3. Variabili d'ambiente (`Settings → Environment Variables`)
- **`NEXT_PUBLIC_SITE_URL`** → imposta il valore `https://kritammuort.vercel.app` (serve a generare gli indirizzi giusti per le anteprime quando condividi un link).
- **`ALLOW_INDEXING`** → **NON aggiungerla** per ora. Finché non c'è, il sito invia automaticamente il segnale `noindex` per non far comparire i disegni finti su Google.
- **Nota importante:** il `noindex` evita i motori di ricerca ma **non è una protezione di privacy** — chiunque abbia il link diretto può aprire il sito.
- **Quando cambi una variabile:** la modifica entra in vigore **solo dal deploy successivo** (se non c'è un nuovo `push`, vai su *Deployments*, clicca i tre puntini `⋯` sull'ultimo deploy e scegli **Redeploy**).

## 4. Cinque controlli rapidi dopo ogni deploy
1. **Apri il sito dal telefono** (connessione normale, non solo dal PC).
2. **Tocca tutte le sezioni:** Home, almeno un paio di disegni (frecce avanti/indietro e cuore) e *Chi sono*.
3. **Prova l'anteprima del link:** incolla il link della home e di un disegno in una chat (es. WhatsApp o Telegram, magari nei messaggi salvati) e controlla che compaiano titolo e immagine.
4. **Misura con PageSpeed Insights** (https://pagespeed.web.dev/) su **Dispositivi mobili** e **Desktop** *(finché il `noindex` è attivo il voto SEO sarà più basso di 100: è voluto)*.
5. **Controlla che non ci siano errori visibili** o scritte tagliate.

## 5. Se un deploy fallisce (pallino rosso su Vercel)
1. Apri la scheda **Deployments** su Vercel e clicca sulla riga con l'errore.
2. Apri la sezione **Build Logs**, copia il testo rosso dell'errore e incollalo nella chat con **Claude**: non provare a cambiare impostazioni a caso.

## 6. Avvertenze per questa fase
- **Non collegare ancora un dominio personalizzato** e **non diffondere il link pubblicamente** finché ci sono le opere dimostrative.
- Ricorda che il piano gratuito **Vercel Hobby** consente solo uso **personale e non commerciale** (se in futuro dal sito si venderanno stampe o commissioni, servirà passare al piano Pro).

## 7. Database, Blob e variabili segrete

Dalla Sessione 03 la galleria legge le opere vere dal database **Neon Postgres** e carica le immagini ottimizzate su **Vercel Blob**.

### Servizi collegati su Vercel (`Storage`)
1. **Neon Postgres** (piano **Free**, dal Marketplace Vercel): salva i metadati delle opere (`artworks`), i cuori anonimi (`hearts`), le impostazioni del sito (`site_settings`) e i limiti di frequenza (`login_attempts`, `heart_rate_limits`, con IP sempre in forma di hash).
   - Nota: sul piano Free di Neon il database va in pausa dopo ~5 minuti di inattività; la prima apertura di `/admin` dopo una pausa può impiegare 1–2 secondi in più. La galleria pubblica resta veloce grazie alla cache.
2. **Vercel Blob** (store pubblico **`Images`**): ospita le versioni ottimizzate dei disegni (`thumb`, `display`, `og.jpg`) e l'eventuale immagine della pagina *Chi sono*. Gli originali (`.kra` / PNG ad alta risoluzione) restano sempre sul PC dell'artista.

### Variabili d'ambiente (`Settings → Environment Variables`)
- **`DATABASE_URL`** — aggiunta automaticamente da Neon quando colleghi il database.
- **`BLOB_READ_WRITE_TOKEN`** — aggiunta automaticamente da Vercel Blob quando colleghi lo store.
- **`ADMIN_PASSWORD`** — password unica (almeno 16 caratteri) per accedere a `/admin`. Se va cambiata o dimenticata, basta modificarla qui su Vercel e fare **Redeploy**.
- **`SESSION_SECRET`** — stringa casuale lunga (64 caratteri, es. generata con `openssl rand -hex 32`) usata dal server per firmare il cookie di sessione e gli hash anonimi dei cuori. Cambiarla disconnette le sessioni admin attive.
- **`USE_MOCK_DATA`** — non impostare su Vercel (in produzione è sempre ignorata). In locale può valere `true` solo per visualizzare i 12 disegni dimostrativi senza database.

### Applicare le migrazioni del database
Ogni volta che arriva una nuova migrazione in `db/migrations/` (es. `002_m1_complete.sql` della Sessione 04), esegui dal terminale nella cartella del progetto (con `.env.local` configurato):
```bash
npm run db:migrate
```
Il comando è sicuro da rilanciare: applica solo le migrazioni non ancora eseguite.

### Regole di sicurezza da ricordare
- **Mai** committare `.env.local` né incollare password o token in chat.
- Se una password o un token finisce per errore in chat o in un file condiviso, rigeneralo subito su Vercel.
- L'area `/admin` resta sempre protetta da `noindex, nofollow` anche quando in futuro attiverai `ALLOW_INDEXING=true` per la galleria pubblica.

