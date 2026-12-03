# SESSIONE 01 — Scheletro, design system, primo deploy

**Per:** Antigravity (Neon pianifica, Hydrogen esegue).
**Il committente non è tecnico:** spiega ogni passo manuale in italiano, uno alla volta, e attendi conferma prima del successivo.

## 0. Prima di tutto
1. Leggi `PROJECT.md` per intero (se non è ancora nel progetto, il committente lo incollerà nella cartella principale: chiedigli di farlo).
2. **Non scrivere codice finché non hai presentato il PIANO (sezione 1) e ricevuto un OK esplicito.**

---

## 1. PLAN

**Obiettivo:** un sito Next.js ancora senza dati veri, ma già bellissimo, online su Vercel, con il design system "Crepuscolo gommoso", navigazione funzionante e una galleria con opere finte.

**Fuori scope:** Blob, database, login, upload, cuori reali, dominio personalizzato, qualsiasi libreria non necessaria.

**Criteri di fatto (tutti verificabili):**
1. Il sito è online su un URL Vercel e si apre da telefono.
2. Esistono le pagine `/` (galleria con 12 opere finte), `/opera/[slug]` (dati finti) e `/chi-sono`, più una pagina 404 curata.
3. Il design segue PROJECT.md §7: palette, vetro, bottoni gel, forme, tipografia, animazioni elastiche.
4. Nav mobile (barra inferiore fluttuante) e desktop (pillola in alto) funzionanti.
5. Il pulsante cuore ha animazione completa ma stato solo locale; "condividi" usa Web Share con fallback "copia link".
6. Definition of Done di PROJECT.md §8 soddisfatta.

**Nel piano segnala:** rischi, dubbi, scelte che vorresti fare diversamente da PROJECT.md (non applicarle senza OK).

---

## 2. BUILD

Passi piccoli, test dopo ciascuno, commit piccoli (messaggi in inglese).

1. **Ambiente:** verifica Node, git, account GitHub e Vercel. Se manca qualcosa, guida il committente.
2. **Progetto:** crea Next.js (App Router, TypeScript, Tailwind, ESLint) nella cartella corrente. `PROJECT.md` resta nella radice.
3. **Design tokens:** variabili CSS e tema Tailwind da PROJECT.md §7. Font Fredoka (titoli) e Nunito (testo) via `next/font`.
4. **Componenti base:** `PageShell` (sfondo crepuscolo + stelline), `GlassNav`, `GelButton`, `ArtCard`, `HeartButton` (pop + mini cuori in CSS), `ShareButton`.
5. **Pagine:** `/`, `/opera/[slug]`, `/chi-sono`, 404. Opere finte = gradienti o SVG pastello generati nel codice (**nessuna immagine con copyright**, nessun personaggio di Adventure Time).
6. **Stati vuoti** con testo caldo in italiano (vedi §7 di PROJECT.md).
7. **Responsive** a 375/768/1280 px. Rispetta `prefers-reduced-motion`.
8. **Immagini:** usa `<img>` o `next/image` con `unoptimized` (vedi PROJECT.md §5).
9. **Git:** inizializza il repo, crea il repository GitHub (guida il committente passo passo), push.
10. **Vercel:** collega il repo, ottieni il deploy di anteprima e poi di produzione.

---

## 3. DEPLOY / VALIDATE

Esegui e riporta il risultato di ogni voce:
- [ ] `build`, `lint`, `typecheck` senza errori
- [ ] Console del browser pulita (home, opera, chi-sono)
- [ ] Lighthouse mobile ≥ 90 (Performance, Accessibilità, Best Practices)
- [ ] Controllo manuale a 375 / 768 / 1280 px
- [ ] Navigazione: home → opera → indietro; swipe o frecce tra opere
- [ ] Cuore e condividi funzionano (su telefono: foglio di condivisione nativo)
- [ ] Animazioni disattivate con "riduci movimento" attivo
- [ ] URL Vercel aperto da telefono

**Chiusura:** aggiorna in `PROJECT.md` le sezioni **Stato** (fatto/prossimo) e **Registro decisioni** (ogni scelta non prevista dal brief, con motivo). Ultimo commit e push.

---

## 4. Report per Claude (il committente lo copia qui in chat)

```
SESSIONE 01 — REPORT
Link deploy:
Screenshot mobile (375px): home / opera / chi-sono
Screenshot desktop: home
build / lint / typecheck: OK o errori
Lighthouse mobile (Perf / A11y / Best Practices):
Decisioni prese non previste dal brief:
Problemi o dubbi:
Hash ultimo commit:
```
