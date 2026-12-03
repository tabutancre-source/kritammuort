# PROJECT.md — Galleria d'arte digitale

> **Memoria condivisa del progetto.** Ogni sessione (chat o run in Antigravity) INIZIA leggendo questo file e FINISCE aggiornando le sezioni "Stato" e "Registro decisioni". Se la richiesta di una sessione è in conflitto con questo file, fermati e chiedi.

Ultimo aggiornamento: 2026-12-03 · Fase: SETUP/PLAN del Modulo 1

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
- Cuori anonimi: 1 per visitatore per opera, si può togliere (toggle).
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
- **Vercel Blob** per le immagini (solo versioni ottimizzate, vedi §5).
- **Postgres dal Marketplace Vercel** per metadati e cuori. Provider da scegliere in S02 dopo aver verificato i limiti gratuiti correnti (attenzione: un provider si chiama "Neon", nome omonimo del modello Gemini 4 Neon, ma sono cose diverse).
- **Auth admin:** password unica in variabile d'ambiente `ADMIN_PASSWORD` + cookie di sessione `httpOnly`, con limite ai tentativi. Recupero: il committente cambia la variabile su Vercel.
- **Font:** via `next/font` (self-hosted).
- **Regola:** nessuna libreria extra senza una riga di motivazione nel Registro decisioni. Preferire soluzioni noiose e standard.
- **Segreti:** mai nel repo. `.env.local` in `.gitignore`, `.env.example` versionato.

## 5. Vincoli noti (verificati il 2026-12-03, da ricontrollare prima del lancio)

- **Vercel Hobby = solo uso personale e non commerciale.** Se lei venderà stampe o prenderà commissioni dal sito, serve il piano Pro.
- **Vercel Blob su Hobby:** gratuito entro soglie; superate, non si paga ma Blob diventa inaccessibile per 30 giorni (le immagini smettono di essere servite). Soglie indicative: ~1 GB di storage, ~10 GB di trasferimento al mese. **Verificare nella dashboard.**

**Conseguenze di progetto:**
1. Ridimensionamento **nel browser** prima dell'upload.
2. Due versioni per opera: `thumb` (~600 px sul lato lungo) e `display` (~2000 px), in WebP o JPEG (qualità ~82, indicativa).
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
  thumbUrl, displayUrl, width, height
  sortOrder (int), heartCount (int)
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
| # | Obiettivo |
|---|---|
| S01 | Scheletro + design system + primo deploy (dati finti) |
| S02 | Database + Blob + login admin |
| S03 | Upload e gestione opere in admin |
| S04 | Galleria pubblica reale + pagina opera + condivisione |
| S05 | Cuori + "Chi sono" + impostazioni sito |
| S06 | Rifinitura, dominio, guida di una pagina per lei (handover) |

## 9. Stato

- **Fase:** SETUP/PLAN (M1).
- **Fatto:** visione, scope, stack proposto, design system, vincoli Vercel verificati.
- **Prossimo:** S01.
- **Domande aperte:**
  1. Nome del sito e dominio (ne ha già uno?).
  2. Lingua: solo italiano in M1? (assunto: sì)
  3. Originali pesanti online: no per ora (vedi §5). Se vuole conservarli sul sito, serve Pro o altro storage.
  4. Venderà stampe o commissioni dal sito? (cambia piano Vercel)
  5. "Decide tutto lei": assunto = lei gestisce contenuti e testi del sito da `/admin`, senza dover chiedere a nessuno. Da confermare.
  6. Privacy del diario (M2): da definire all'inizio di M2. Default: privato.

## 10. Registro decisioni

| Data | Decisione | Motivo |
|---|---|---|
| 2026-12-03 | Visitatori: guardano + cuori (no commenti, no account) | Semplicità, niente moderazione |
| 2026-12-03 | Solo immagini fisse PNG/JPG | Krita esporta PNG/JPG; storage e banda sotto controllo |
| 2026-12-03 | Lei usa il sito dopo la consegna e decide tutto | Autonomia: admin autoesplicativo |
| 2026-12-03 | Solo versioni ottimizzate online, originali sul PC di lei | Soglie gratuite di Vercel Blob |
| 2026-12-03 | Prima sessione = deploy a vuoto con dati finti | Validare presto la catena Git → Vercel |
