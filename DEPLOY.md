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
*(Sezione vuota predisposta per la Sessione 03 — verrà compilata quando collegheremo Neon Postgres, Vercel Blob e la password dell'area `/admin`.)*
