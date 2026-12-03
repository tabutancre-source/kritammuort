# PROJECT.md — Galleria d'arte digitale

> **Memoria condivisa del progetto.** Ogni sessione (chat o run in Antigravity) INIZIA leggendo questo file e FINISCE aggiornando le sezioni "Stato" e "Registro decisioni". Se la richiesta di una sessione è in conflitto con questo file, fermati e chiedi.

Ultimo aggiornamento: 2026-12-03 · Fase: M1 completato (S04 chiusa, pronto per validazione e poi M2)

---

## 1. Visione

Un sito leggero e bellissimo dove un'artista digitale (disegna con Krita) mostra le sue opere al mondo. Lei carica, decide e cura tutto da sola. Chiunque può guardare, lasciare un cuore e condividere un link.

- **Tono:** dolce, accogliente, premuroso.
- **Estetica:** iOS "gommoso / caramelloso" con un'anima crepuscolare ispirata a Marceline (Adventure Time).
- **Natura del progetto:** modulare. M1 = galleria. M2 = diario. M3 = "pacchetto di contesto" per le AI.

## 2. Persone

| Chi | Cosa può fare |
|---|---|
| **Artista (admin)** | Una sola persona, non tecnica. Decide tutto: cosa pubblicare, titoli, ordine, testi del sito. L'uso quotidiano non deve mai dipendere dal committente. |
| **Visitatore** | Anonimo. Guarda, mette/toglie un cuore, condivide un link. Nessun account, nessun commento. |
| **Committente** | Non tecnico. Coordina il progetto con Claude. Ogni passo manuale va spiegato **in italiano, uno alla volta**. |

## 3. Scope

### M1 — Galleria (IN)
- Galleria pubblica a griglia + pagina singola opera (immagine grande, navigazione swipe/frecce).
- Link condivisibile per ogni opera, con anteprima social (Open Graph).
- Cuori anonimi **reali**: partono da zero, 1 per visitatore per opera, si possono togliere (toggle). Vedi §7, "Il cielo di stelline".
- Pulsante "condividi" (Web Share API, fallback "copia link").
- Pagina "Chi sono" (testo + immagine opzionale).
- Area `/admin` protetta da password: caricamento PNG/JPG (anche multiplo), titolo, descrizione, tag, data dell'opera, testo alternativo, bozza/pubblicata, riordino, eliminazione; modifica di titolo del sito, sottotitolo e testo "Chi sono".
- Indicatore dello spazio usato in admin, con avvisi.
- Mobile-first, accessibilità di base.

### Fuori scope in M1 (OUT)
Commenti, account visitatori, GIF/video, diario, pacchetto AI, multi-lingua, analytics, e-commerce, ricerca.

### Roadmap moduli
1. **M1 Galleria** (questo documento).
2. **M2 Diario:** voci di testo con data e tag, **private per impostazione predefinita**.
3. **M3 Pacchetto di contesto:** esportazione (Markdown con front matter / JSON) di opere e voci di diario **scelte da lei**, da "taggare" alle AI come contesto. In seguito, eventualmente, un endpoint o server MCP.

## 4. Stack (decisioni)

- **Next.js** (App Router) + **TypeScript** + **Tailwind CSS**.
- **Vercel** per hosting, deploy da Git (GitHub).
- **Vercel Blob** (store pubblico) per le immagini, solo versioni ottimizzate (vedi §5). Upload **direttamente dal browser** (`upload()` + `handleUpload()` di `@vercel/blob/client`), con autenticazione sul server prima di emettere il token.
- **Neon Postgres** (dal Marketplace Vercel, piano Free) per metadati e cuori. Scelto al posto di Supabase perché il piano gratuito di Supabase mette in pausa i progetti inattivi, scomodo per un sito a basso traffico. Attenzione: il database "Neon" non c'entra con il modello Gemini 4 Neon. Query parametrizzate; un ORM solo se riduce chiaramente il rischio (decisione nel PLAN di S03).
- **Auth admin:** password unica in variabile d'ambiente `ADMIN_PASSWORD` + cookie di sessione `httpOnly`, con limite ai tentativi. Recupero: il committente cambia la variabile su Vercel. Cookie firmato con `SESSION_SECRET`; la sessione va ricontrollata **dentro ogni** azione server e route admin, non solo in un filtro iniziale.
- **Font:** via `next/font` (self-hosted).
- **Regola:** nessuna libreria extra senza una riga di motivazione nel Registro decisioni. Preferire soluzioni noiose e standard.
- **Segreti:** mai nel repo. `.env.local` in `.gitignore`, `.env.example` versionato.

## 5. Vincoli noti (verificati il 2026-12-03, da ricontrollare prima del lancio)

- **Vercel Hobby = solo uso personale e non commerciale.** Se lei venderà stampe o prenderà commissioni dal sito, serve il piano Pro.
- **Vercel Blob su Hobby:** gratuito entro soglie; superate, non si paga ma Blob diventa inaccessibile per 30 giorni (le immagini smettono di essere servite). Soglie indicative: ~1 GB di storage, ~10 GB di trasferimento al mese. **Verificare nella dashboard.**
- **Neon Free:** piano permanente, 1 GB di storage per progetto, 100 CU-ore di calcolo al mese, calcolo sospeso dopo 5 minuti di inattività (la prima richiesta dopo una pausa è più lenta). Oltre 1 GB le scritture falliscono, senza addebiti. (Verificato il 2026-12-03.)
- **Funzioni Vercel:** il corpo di una richiesta non può superare 4.5 MB, quindi gli upload vanno dal browser direttamente a Blob. (Verificato il 2026-12-03.)

**Conseguenze di progetto:**
1. Ridimensionamento **nel browser** prima dell'upload.
2. Tre versioni per opera: `thumb` (~600 px sul lato lungo), `display` (~2000 px), entrambe WebP (JPEG come ripiego, qualità ~82, indicativa), e `og` (JPEG 1200×630 per le anteprime social, più sicuro del WebP).
3. Gli **originali non vengono caricati**: restano sul PC di lei (file `.kra` e PNG).
4. Indicatore spazio in admin con avviso al 70% e al 90%.
5. **Nessuna dipendenza** dall'ottimizzazione immagini di Vercel (ha limiti propri): usare `<img>` o `next/image` con `unoptimized`.

## 6. Modello dati (minimo, pensato per crescere)

```
Artwork
  id (uuid), slug (unico, derivato dal titolo)
  title, description?, altText
  tags: string[]
  madeOn?: data in cui l'ha disegnata
  status: 'draft' | 'published'
  thumbUrl, displayUrl, ogUrl, width, height
  sortOrder (int)     // i cuori NON stanno qui: il conteggio si ricava dalla tabella Heart
  createdAt, updatedAt

Heart
  artworkId, visitorHash, createdAt     // unico su (artworkId, visitorHash)

SiteSettings (riga unica)
  siteTitle, tagline, aboutText, aboutImageUrl?
```

**Principi:**
- Ogni contenuto ha un campo di visibilità esplicito e il **default è il più restrittivo**. Il diario (M2) nasce `private`.
- Il formato è pensato fin da ora per essere esportabile (M3).
- **Cuori:** `visitorHash` = hash di (cookie anonimo casuale + sale segreto). Nessun IP salvato in chiaro. Rate limit per IP. Non è anti-frode perfetto: accettato.
- Privacy/cookie: nessun analytics in M1. Da rivalutare insieme prima del lancio.

## 7. Design system "Crepuscolo gommoso"

**Idea:** un tramonto viola-rosa dolce (non horror), vetro smerigliato come iOS, bottoni di gelatina che si schiacciano. Marceline appare solo come atmosfera: **non riprodurre il personaggio, né loghi o artwork della serie.**

**Palette (token CSS):**
```
--bg-deep:      #1E1236   notte viola
--bg-mid:       #3B2468
--bg-glow:      #8A4F9E   orizzonte
--candy-pink:   #FF8FC7
--candy-lilac:  #C9A7FF
--candy-peach:  #FFC8A8
--strawberry:   #FF4D6D   accento (cuori, azioni principali)
--moon:         #C9D3EA   testo secondario (grigio-azzurro lunare)
--cream:        #FFF3F8   testo principale su scuro
--glass-bg:     rgba(255,255,255,0.12)
--glass-border: rgba(255,255,255,0.25)
```
Sfondo: gradiente verticale `bg-deep → bg-mid → bg-glow`, con stelline sottili. Tema unico in M1, ma tutto via variabili per poter aggiungere una variante chiara.

**Forme:** card r=28px · bottoni a pillola · miniature r=22px · gap griglia 14px.
**Gel (bottoni):** gradiente pink→lilac, highlight interno in alto (`inset 0 2px 0 rgba(255,255,255,.6)`), ombra colorata morbida.
**Vetro:** `backdrop-filter: blur(24px)`, bordo 1px `glass-border`, riflesso interno leggero.
**Movimento:** curva elastica `cubic-bezier(.34,1.56,.64,1)`; pressione `scale(.96)`; hover `scale(1.03)`; transizione di pagina 200ms. Il cuore fa un "pop" con una piccola esplosione di 6 mini cuori/fragole (solo CSS). **Rispettare sempre `prefers-reduced-motion`.**
**Tipografia:** titoli arrotondati (Fredoka), testo Nunito.
**Motivi ammessi:** fragole, pipistrelli stilizzati, stelline, luna crescente.
**Navigazione:** mobile = barra inferiore fluttuante in vetro (Galleria, Chi sono); desktop = barra a pillola centrata in alto.
**Galleria:** masonry (2 colonne mobile, 3-4 desktop), proporzioni rispettate, lazy loading, placeholder sfocato.
**Voce dei testi:** italiano, calda, seconda persona, emoji con parsimonia. Esempio di stato vuoto: "Ancora nessun disegno qui… il primo arriva presto 🍓".
**Accessibilità:** contrasto testo AA, focus visibile, `alt` obbligatorio per ogni opera, bersagli touch ≥ 44px.

**Regole di contrasto (calcolate sui token, AA testo piccolo = 4.5:1):**
- `--cream` va bene ovunque (min. 5.26:1, anche sulla fascia più chiara del gradiente).
- `--moon` va bene su `--bg-deep` e `--bg-mid` (≥ 8.5:1); su `--bg-glow` è 3.79:1 → **non** per testo piccolo.
- `--candy-pink` / `--candy-lilac` come testo: solo su `--bg-deep` / `--bg-mid`; su `--bg-glow` sono ~2.7:1 → vietati.
- Bottoni pastello (pink/lilac): testo `--bg-deep` (≥ 8.3:1).
- Bottoni `--strawberry`: testo `--bg-deep` (5.47:1). **Mai `--cream` su fragola (2.97:1).**

### Il cielo di stelline (cuori che si sentono veri)

**Obiettivo:** far *percepire* che i cuori sono di persone vere, **senza mai scriverlo** e senza account.
1. Ogni cuore accende **una stellina** in una piccola striscia di cielo sotto l'opera. Posizioni deterministiche (lo stesso cielo per tutti), tre dimensioni, colori pastello (pink/lilac/peach), brillio lento. Max ~40 stelline disegnate; oltre, il cielo si fa più fitto e compare il numero.
2. La **tua** stellina è color fragola, con un alone morbido, e resta accesa dopo il ricaricamento.
3. Il conteggio **parte da zero**. Nelle card si mostra solo se > 0 (a zero: cuore vuoto, nessun numero). Mai numeri inventati, mai un "minimo" artificiale.
4. Microtesto con tempo umano e vero nella pagina opera: "ultimo cuore: poco fa / stamattina / ieri sera / stanotte 🌙 / 3 giorni fa". Nessuna frase tipo "cuori veri".
5. **Dal vivo:** a scheda visibile, ogni ~30 s si aggiornano i conteggi delle opere in vista. Se salgono, si accende una nuova stellina e il numero fa un piccolo "tick". Stop dopo ~5 minuti di inattività o a scheda nascosta. Con `prefers-reduced-motion`: niente brillio né tick.
6. **Per lei** (S05): in admin un saluto come "Dall'ultima volta: 7 nuovi cuori 🍓" e un segno "nuovi" sulle opere.

**Anti-abuso:** un cuore per visitatore per opera (toggle), `visitorHash` come in §6, limite di frequenza per IP. Imperfetto ma accettato.

## 8. Processo di lavoro

### Due livelli, stesso ciclo: SETUP/PLAN → BUILD → DEPLOY

- **Livello progetto:** ogni modulo (M1, M2, M3) attraversa le tre fasi. Il piano del modulo sta in questo file.
- **Livello sessione:** ogni chat/run ha un brief (`SESSION-XX.md`) con tre blocchi: PLAN, BUILD, DEPLOY/VALIDATE.
- **Collante:** questo file. Si legge all'inizio, si aggiorna alla fine.

### Ruoli
- **Claude (chat):** regia. Scrive specifiche e brief, definisce i test, rivede i report.
- **Antigravity:** costruzione. Neon pianifica, Hydrogen esegue (Orchestrator). Carbon solo se un problema resta bloccato.
- **Committente:** ponte. Incolla i brief, riporta i risultati con il formato del report.

### Regole di sessione
1. **Inizio:** leggi PROJECT.md.
2. **PLAN:** presenta obiettivo, fuori scope, criteri di fatto, rischi. **Fermati e aspetta l'OK** prima di scrivere codice.
3. **BUILD:** passi piccoli, test dopo ogni passo, commit piccoli (messaggi in inglese: `feat:`, `fix:`, `chore:`).
4. **DEPLOY/VALIDATE:** deploy preview su Vercel, checklist, report.
5. **Fine:** aggiorna "Stato" e "Registro decisioni", ultimo commit.
6. **Se manca un'informazione o serve una decisione fuori scope:** chiedi, non inventare.
7. **Se serve un'azione manuale** (account, variabili d'ambiente, DNS): spiegala in italiano, un passo alla volta.
8. Per Antigravity: task piccoli e commit frequenti, per ridurre il danno di eventuali interruzioni di sessione.

### Definition of Done (vale per ogni sessione)
- `build`, `lint` e `typecheck` passano senza errori.
- Nessun errore in console.
- Funziona a 375px, 768px e 1280px.
- Lighthouse mobile ≥ 90 (Performance, Accessibilità, Best Practices).
- Contrasto AA e `prefers-reduced-motion` rispettati.
- Deploy riuscito e link verificato.
- PROJECT.md aggiornato.

### Piano sessioni M1
| # | Obiettivo | Stato |
|---|---|---|
| S01 | Scheletro + design system + dati finti | Chiusa (online, PSI mobile 99/100/100/100) |
| S02 | Debug, rifinitura, noindex, performance, `DEPLOY.md` | Chiusa (V2 verificata e inviata su `main`) |
| S03 | Fondamenta (DB, Blob, login) + **primo upload** + galleria dal database + modifica metadati | Chiusa (deployata e verificata su Vercel) |
| S04 | Fix bug mobile Safari iOS + **cuori reali** + **"Chi sono"/impostazioni** + **admin completo** (riordino, upload multiplo, spazio Blob) + `GUIDA-ARTISTA.md` | Completata (in attesa di migrazione DB `002` e validazione finale su dispositivo reale) |

## 9. Stato

- **Fase:** M1 completato (pronto per validazione finale e poi M2).
- **Fatto (S01, chiusa):** scheletro Next.js, design system, 12 opere finte, pagine `/`, `/opera/[slug]`, `/chi-sono`, 404, immagine Open Graph, icona. Deploy su https://kritammuort.vercel.app/ (repo privato `tabutancre-source/kritammuort`, commit S01 `9082ce1`).
- **Fatto (S02, chiusa e approvata):**
  - Attivato doppio `noindex, nofollow` (`meta robots` + header `X-Robots-Tag`) controllato da `ALLOW_INDEXING` (default spento) con `/robots.txt` permissivo (`Allow: /`).
  - Centralizzato nome segnaposto, testi e risoluzione `metadataBase` (`NEXT_PUBLIC_SITE_URL` → `VERCEL_PROJECT_PRODUCTION_URL`) in `src/lib/site.ts`.
  - Rimossi tutti i conteggi cuori inventati, marcati i dati con `isMock` in `src/lib/mock-artworks.ts`, migrata chiave `localStorage` a `kritammuort:hearts:v2` (con pulizia di `v1`).
  - Rimosso l'hook di debug `/?empty=1` (`GalleryGrid` e `ArtCard` sono ora Server Component puri) e corretto il testo sotto la griglia in frase neutra desktop/mobile.
  - Corretto il bug di ereditarietà Open Graph su `/opera/[slug]`, portati a `0` gli errori `axe-core`, aggiornati `tailwindcss` e `@tailwindcss/turbopack` a `4.3.5`, dichiarato `engines.node >=22.0.0`, scritti `README.md` e `DEPLOY.md`.
- **Fatto (S03, chiusa e verificata su Vercel):**
  - Database Neon Postgres (`db/migrations/001_init.sql`, `npm run db:migrate`), auth `/admin` con cookie firmato e rate limit, pipeline immagini client-side (`thumb`, `display`, `og.jpg`), upload diretto su Vercel Blob, CRUD opere e modifica metadati senza cambiare `slug`.
- **Fatto (S04, BUILD completato):**
  - **Fix mobile Safari iOS:** rimosso CSS `columns-*` da `GalleryGrid.tsx` e sostituito con CSS Grid responsive (`1/2/3-4` colonne in base al numero di opere, `items-start`, `min-w-0` e `isolate` sulle card, padding inferiore safe-area in `PageShell.tsx` sopra la `GlassNav` fluttuante).
  - **Migrazione `002_m1_complete.sql`:** aggiunte tabelle `hearts`, `site_settings` (riga unica con seed iniziale) e `heart_rate_limits`.
  - **Cuori reali anonimi:** cookie `kritammuort_visitor` (`httpOnly`), `visitor_hash` HMAC-SHA256, rate limit per IP hashato (30 req/min), `GET /api/hearts` (senza svegliare Neon se il cookie è assente) + `POST /api/hearts/toggle` (solo opere `published`, `revalidateTag('hearts', 'max')`), `HeartsProvider` con aggiornamento ottimistico e rollback, rimossa logica `localStorage`.
  - **Impostazioni sito e "Chi sono" da `/admin`:** `getSiteSettings()` cached con `'use cache'` + `cacheTag('site-settings')`, form **"Identità e Chi sono"** in `/admin` protetto da `requireAdminSession()` con upload/sostituzione/rimozione immagine `site/about-<uuid>.(webp|jpg)` e pulizia automatica del vecchio blob, `updateTag('site-settings')`.
  - **Admin completo:** riordino opere su/giù (`sort_order` normalizzato in transazione SQL + `MIN(sort_order) - 1` alla creazione), upload dropzone 100% in italiano singolo e multiplo sequenziale con titoli modificabili, indicatore spazio Vercel Blob (`list()`) con avvisi al 70% e 90%.
  - **Documentazione:** scritta guida `GUIDA-ARTISTA.md` (1 pagina in italiano semplice) e aggiornati `DEPLOY.md` e `PROJECT.md`.
- **Aperto:** esecuzione di `npm run db:migrate` sul database Neon per applicare `002_m1_complete.sql` e validazione finale su iPhone/dispositivi reali.
- **Prossimo:** validazione M1 con opere vere dell'artista, eventuale attivazione `ALLOW_INDEXING=true` al lancio pubblico, poi avvio M2 (diario privato).
- **Domande aperte:**
  1. Nome del sito: ora modificabile direttamente dall'artista in `/admin` ("Identità e Chi sono").
  2. Lingua: solo italiano in M1 (assunto: sì).
  3. "Caricare le opere originali": inteso come "i suoi disegni veri". Se servono invece i file in piena risoluzione online, va rivisto §5 (storage).
  4. Venderà stampe o commissioni dal sito? (cambia piano Vercel)
  5. Privacy del diario (M2): da definire all'inizio di M2. Default: privato.
  6. Informativa privacy/cookie minima per il cookie anonimo dei cuori: da valutare prima del lancio (questo documento non è consulenza legale).

## 10. Registro decisioni

| Data | Decisione | Motivo |
|---|---|---|
| 2026-12-03 | Visitatori: guardano + cuori (no commenti, no account) | Semplicità, niente moderazione |
| 2026-12-03 | Solo immagini fisse PNG/JPG | Krita esporta PNG/JPG; storage e banda sotto controllo |
| 2026-12-03 | Lei usa il sito dopo la consegna e decide tutto | Autonomia: admin autoesplicativo |
| 2026-12-03 | Solo versioni ottimizzate online, originali sul PC di lei | Soglie gratuite di Vercel Blob |
| 2026-12-03 | Prima sessione = scheletro con dati finti | Validare presto la catena Git → Vercel |
| 2026-12-03 | S01 *(confermata in S02)*: nome segnaposto "Nuvole di Fragola" centralizzato in `src/lib/site.ts`; repo privato `kritammuort` | Cambio futuro in un'unica riga |
| 2026-12-03 | S01 *(confermata in S02)*: masonry con colonne CSS (l'ordine di lettura scorre per colonne) | Zero JavaScript extra, fluida da 320 a 1920 px *(superata in S04 per bug WebKit)* |
| 2026-12-03 | S01 *(confermata in S02)*: testo `--bg-deep` sui bottoni gel pastello | Contrasto ≥ 8.3:1 AA verificato con `axe-core` |
| 2026-12-03 | S01/S02 *(verificata)*: Next `16.5.0`, React `19.3.1`, Tailwind aggiornato a `4.3.5` + `@tailwindcss/turbopack@4.3.5`, `engines.node >=22.0.0` | `npm audit` = 0 vulnerabilità; versioni esatte e allineate |
| 2026-12-03 | S02 (B1): mantenute `cacheComponents: true` e `partialPrefetching: true` in `next.config.ts` | `cacheComponents` abilita PPR, `'use cache'`/`cacheTag` e `<Activity>`; `partialPrefetching` evita N prefetch sulle card |
| 2026-12-03 | S02 (B2): rimosso completamente l'hook di debug `/?empty=1` | Evita codice debug in produzione e rende `GalleryGrid` + `ArtCard` Server Component puri |
| 2026-12-03 | Roadmap: inserita S02; il deploy lo fa il committente; DB/Blob/admin slittano a S03 | Verificare e ripulire V1 prima di aggiungere il backend |
| 2026-12-03 | Il sito pubblicato con dati finti è **non indicizzabile** (`noindex`) finché non c'è contenuto vero | Evitare che opere finte compaiano nei motori di ricerca. Non è privacy: chi ha il link può aprirlo |
| 2026-12-03 | Regole di contrasto per i token (vedi §7) + pillole `bg-deep` nella zona `--bg-glow` | Misurate con `axe-core`: 0 violazioni AA su tutte le rotte |
| 2026-12-03 | S01 chiusa: deploy online fatto dal committente, PageSpeed mobile 99/100/100/100 | Misure reali dal sito pubblicato |
| 2026-12-03 | Database: Neon Postgres (Free) dal Marketplace, non Supabase | Il piano gratuito di Supabase va in pausa per inattività; quello di Neon è permanente con calcolo sospeso a riposo |
| 2026-12-03 | Upload dal browser verso Blob; tre versioni generate nel browser (thumb, display, og.jpg) | Limite di 4.5 MB delle Funzioni; `og` in JPEG per le anteprime social |
| 2026-12-03 | `heartCount` tolto da Artwork; cuori finti azzerati (`isMock: true`, storage `v2`) | Una sola fonte di verità in S04; zero numeri finti online |
| 2026-12-03 | Cuori = "cielo di stelline" (vedi §7): partono da zero, mai numeri finti, tempo umano dell'ultimo cuore, aggiornamento dal vivo con polling | Far percepire cuori veri senza dichiararlo e senza account |
| 2026-12-03 | `noindex` con meta + header `X-Robots-Tag`; **niente** `Disallow: /` in robots.txt | Con robots.txt bloccante Google non legge il noindex |
| 2026-12-03 | S02 (B6): ereditarietà OG riparata puntando a `/opengraph-image` sulle pagine opera | Evitare codice usa-e-getta prima delle `og.jpg` reali su Blob in S03 |
| 2026-12-03 | S02 (F1): brand nella nav reso statico fuori da `<Suspense>` (`NavLinks.tsx`) e rimosso `opacity: 0` da `.page-enter` | Evita lo smontaggio del titolo LCP all'idratazione e i frame iniziali invisibili |
| 2026-12-03 | S02 (F2/F4): provati `experimental.inlineCss` e `browserslist` moderno e ripristinati | Nessun beneficio netto in bundle o Web Vitals |
| 2026-12-03 | S03: SQL puro con `@neondatabase/serverless` + migrazioni numerate (`db/migrations/`), nessun ORM | Schema piccolo (2 tabelle), zero astrazioni superflue, query 100% parametrizzate |
| 2026-12-03 | S03: dipendenze aggiunte `@neondatabase/serverless` e `@vercel/blob` (+ `overrides.zod >=4.6.6` in `package.json`) | Driver Neon Postgres e upload client-side Vercel Blob; override `zod` per azzerare una vulnerabilità transitiva di `@vercel/cli-config` (`npm audit` = 0) |
| 2026-12-03 | S03: `'use cache'` + `cacheTag('artworks')` (anche su `getPublishedArtworkWithNeighbors`) + `updateTag` nelle Server Actions + `generateStaticParams` con placeholder `__placeholder__` | Aggiornamento immediato di galleria e frecce prev/next su pubblicazione/bozza/eliminazione senza rompere il prerendering con `cacheComponents: true` a DB vuoto |
| 2026-12-03 | S03: inclusa in `/admin` la modifica dei metadati (titolo, descrizione, tag, data, alt) di opere esistenti senza cambiare `slug` | Estensione approvata dal capo progetto per evitare di dover ricaricare un'opera per correggere un refuso |
| 2026-12-03 | Roadmap rivista in fette verticali (S03 fondamenta + primo upload; S04 gestione + cuori; S05 Chi sono/impostazioni/novità; S06 dominio e handover) | Sessioni più piccole, più verificabili |
| 2026-12-03 | S04: sostituito CSS `columns-*` in `GalleryGrid.tsx` con CSS Grid responsive (`1/2/3-4` colonne, `items-start`, `min-w-0`) | Risolve i bug WebKit/Safari iOS (colonna vuota, 3ª card senza immagine e sovrapposizione su pillola/footer) garantendo ordine sinistra→destra e CLS = 0 |
| 2026-12-03 | S04: cuori reali con guscio pubblico cached (`getHeartCounts` + `'use cache'`) e fetch client leggero `GET /api/hearts` che evita di interrogare Neon se manca il cookie visitatore | Compatibile con `cacheComponents: true`, nessun risveglio inutile di Neon per visitatori senza cookie, coerenza immediata al reload dopo toggle |
| 2026-12-03 | S04: riordino opere con normalizzazione sequenziale (`0..N-1`) in una singola transazione SQL e `MIN(sort_order) - 1` alla creazione; nessuna nuova dipendenza aggiunta | Funziona anche su righe preesistenti con `sort_order = 0` e mantiene il bundle snello |

