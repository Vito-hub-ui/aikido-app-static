# Aikidō no Michi — variante statica (`aikido-app-static`)

Variante **interamente statica** dell'Aikido App: React + TypeScript + Vite,
**zero backend**. Nessun server applicativo, nessuna chiamata `/api/v1`, nessun
cookie, nessuna sessione, nessun servizio esterno. Il design, il brand
(Aikidō no Michi · 合 · LA VIA DELL'ARMONIA), l'accessibilità, il responsive e
le lazy route della versione full-stack sono conservati.

Contratto di architettura: [`docs/ARCHITETTURA_STATIC.md`](docs/ARCHITETTURA_STATIC.md).
La versione con FastAPI vive separata in `../aikido-app/` e non viene toccata.

## Avvio

```bash
./scripts/avvia-statico.sh     # npm install (se serve) + dev server
# → http://localhost:5174/aikido-app/
```

Oppure manualmente:

```bash
npm install
npm run dev                    # porta fissa 5174, base /aikido-app/
npm test                       # suite Vitest + Testing Library
npm run typecheck
npm run build                  # dist/ senza source map
./scripts/verifica-statica.sh  # typecheck + test + build + controlli "zero backend"
```

L'app funziona anche da file statico servito da qualsiasi HTTP server locale
(`python3 -m http.server` dalla cartella `dist`, poi `/aikido-app/`… usa un
server che rispetti il path, oppure `npm run preview` su porta 4174).

## Come sono organizzati i dati

### Catalogo (sola lettura, nel bundle)

Derivato **fedelmente** dal seed validato della versione full-stack
(`../aikido-app/backend/seed.py`, import via AST il 2026-12-09):

- 7 cinture (dal 6° kyu allo shodan, con colore, hex e descrizione);
- 14 tecniche (immobilizzazioni, proiezioni, armi, ukemi) con passi, gradi e consigli;
- 40 termini di glossario con kanji, pronuncia e traduzione;
- 3 quiz da 5 / 5 / 4 domande, **con risposte corrette e spiegazioni**.

File: `src/model/catalog.data.ts` (dati) + `src/model/catalog.ts` (filtri, ricerca,
correzione). Coerenza garantita da `catalog.test.ts`.

> ⚠️ **I quiz non sono segreti.** In un'app statica domande, risposte corrette e
> spiegazioni sono incorporate nel bundle JavaScript del browser: chiunque apra
> i DevTools può ispezionarle. È dichiarato anche nell'UI della pagina Quiz.
> Sono un sussidio didattico, non una prova sorvegliata.

### Programma d'esame (fonte principale della scuola)

La pagina **`/app/programma`** (lazy, con deep link `/app/programma/:gradeId`) espone il
**Programma di Esami dell'Aikikai d'Italia compilato da Hiroshi Tada Sensei**,
trascritto fedelmente dal PDF fornito `Programma_Esami.pdf` (estrazione via
`pdftotext`, 2026-12-09), **ambito 6° kyū → Shodan incluso**:

| Grado | Preparatori | Tachiwaza | Suwariwaza | Ushirowaza | Hanmihantachiwaza | Aikidō/Aikiken/Aikijō | Totale voci |
|-------|------------:|----------:|-----------:|-----------:|------------------:|:----------------------|------------:|
| 6° kyū | 8 | 5 | – | – | – | – | 13 |
| 5° kyū | 4 | 8 | 4 | – | – | – | 16 |
| 4° kyū | 3 | 18 | 4 | – | – | – | 25 |
| 3° kyū | 2 | 32 | 6 | 6 | – | – | 46 |
| 2° kyū | 1 | 36 | 8 | 9 | 3 | – | 57 |
| 1° kyū | 3 | 37 | 7 | 11 | 5 | – | 63 |
| Shodan | 2 | – | – | – | – | 5 + 2 + 2 | 11 |

**Ashisabaki (collaudo 2026-12-09):** l'elenco dei **14 movimenti dei piedi**
della pagina 32 del documento — 5 righe «su una linea» (1, 2a, 2b, 3a, 3b), 4
«su due linee» (4-7) e 7 nel blocco finale senza titolo (8-14, con la nota del
movimento 9) — è incorporato in `ASHISABAKI_GROUPS` e renderato come **riquadro
dedicato autosufficiente** nella scheda Shodan. Il rimando cartaceo «vedi anche
elenco pag 32» è stato sostituito (unica modifica non tipografica, autorizzata
in collaudo) con il rinvio interno al riquadro.

Requisiti minimi (esatti dal documento): 6° 20h+2 mesi dall'iscrizione ·
5° 20h+2m · 4° 60h+3m · 3° 90h+4m · 2° 100h+4m · 1° 120h+5m · Shodan 200h+12m
dal 1° kyū, età minima 15 anni. File: `src/exam/exam.data.ts` (+ helpers in
`src/exam/programma.ts`). Integrità garantita da `exam.data.test.ts`
(conteggi per grado/sezione, requisiti, campioni per grado, normalizzazioni).

Normalizzazioni applicate **solo a refusi evidenti** dell'estrazione:
`shihōōnage→shihōnage`, `kataterori/karatori→katatetori/katatori` (secondo il
blocco), `ryotetori→ryōtetori`, `jujigaraminage→jūjigaraminage` (grafia
dell'appendice del documento stesso), `omote eura→omote e ura`, spazi mancanti
prima di `(omote`, `katatetorikubishime→katatetori kubishime`,
`ushiroeritori→ushiro eritori`. Nient'altro è stato inventato o rimosso.

- **Il PDF NON è distribuito** con l'app (non finisce in `public/`, `dist/` o nel
  repository): solo contenuti strutturati + attribuzione «Fonte: Aikikai
  d'Italia — Programma di Esami, compilato da Hiroshi Tada Sensei». La
  pubblicazione del documento sarà una scelta separata.
- La dashboard mostra il **prossimo grado** con requisiti e ore a diario,
  etichettate come **autodichiarate e non certificate**; tempi e diario **non
  garantiscono l'ammissione: decide il Responsabile di dōjō** (disclaimer anche
  nella pagina Programma).
- Il catalogo generico (tecniche, glossario) e i **quiz** sono etichettati
  ovunque come **contenuti di studio/ripasso complementari, non programma né
  simulazione ufficiale d'esame**; le associazioni per grado delle schede
  generiche restano orientative e sono dichiarate tali (non risultano
  confermate dal PDF, quindi etichettate, non corrette d'autorità).

### Stato utente (scrivibile, nel browser)

Un **unico documento versionato** in `localStorage`, chiave `aikido-app:data:v1`:

```json
{ "version": 1, "profile": { "name": "…", "belt_level": "…", "created_at": "…" },
  "journal": [ … ], "attempts": [ … ] }
```

- `src/store/storage.ts` — accesso difensivo: storage assente/bloccato →
  l'app resta utilizzabile in modalità volatile con avviso in UI; JSON corrotto
  o schema incompatibile → il payload viene **copiato** in
  `aikido-app:data:v1:corrotto` e si riparte da un archivio vuoto (default sicuri).
- `src/store/document.ts` — validazione runtime rigida (chiavi previste, tipi,
  limiti, id del catalogo) condivisa da caricamento e import.
- `src/store/repository.ts` — repository async unico (profilo, diario CRUD,
  tentativi, statistiche): tutte le query TanStack Query leggono da qui, ogni
  commit notifica i listener e invalida le cache, così dashboard, diario, quiz,
  header e profilo mostrano sempre gli stessi dati.

**Niente autenticazione**: il vecchio login/registrazione è sostituito da un
onboarding di profilo (nome + cintura, `src/pages/OnboardingPage.tsx`). La
guardia `RequireProfile` protegge `/app` con la sola presenza del profilo. Le
route legacy `/accesso` e `/registrati` reindirizzano all'onboarding.

### Limiti coerenti (form, repository, import/export)

Nome 2–80 caratteri · diario ≤ 500 voci · ≤ 20 tecniche per voce · note ≤ 5000
caratteri · durata 1–1440 minuti · tentativi ≤ 300 (i più vecchi cadono) ·
file d'import ≤ 4 MB.

## Export / Import / Reset

Tutto dal **Profilo** → pannello "I tuoi dati, nel tuo browser".

- **Export JSON**: scarica `aikido-app-dati-AAAA-MM-GG.json`, busta
  `{ kind: "aikido-app-static/export", version, exported_at, profile, journal, attempts }`.
- **Import JSON**: parse + validazione **completa prima di ogni scrittura**;
  poi mostra l'anteprima (nome, conteggi, data export) e richiede conferma
  esplicita. Annullando, in storage non è cambiato nulla. Gli errori sono
  elencati in italiano con il path del problema (`profile.belt_level`,
  `journal.2`…). I valori importati finiscono nel DOM solo come testo React:
  **nessun HTML/script importato viene mai eseguito**.
- **Reset dati**: richiede una conferma esplicita a due passaggi e riporta
  all'onboarding. Non esiste "logout": non c'è alcuna sessione.

## Trasferire i dati

I dati restano **solo nel browser** usato: non sono sincronizzati con nulla.
Per passare a un altro dispositivo: export → copia il file → import.
Cancellando i dati di navigazione del browser l'archivio locale viene perso:
esporta regolarmente.

## GitHub Pages

La build è pronta per una pubblicazione in sottopercorso `/aikido-app/`:

- `vite.config.ts` → `base: '/aikido-app/'`; `BrowserRouter` usa lo stesso basename;
- dev/preview su `http://localhost:5174/aikido-app/` (porta 5174 strict, non collide
  con la full-stack su 5173);
- `npm run build` esegue `scripts/postbuild.mjs` che genera `dist/404.html`
  (copia della shell SPA: i deep link funzionano anche senza rewrite server)
  e `dist/.nojekyll`;
- source map disattivate;
- `.github/workflows/deploy-pages.yml` è incluso **ma inattivo** (solo
  `workflow_dispatch`): decommenta il trigger `push:` e configura
  Settings → Pages → "GitHub Actions" quando deciderai di pubblicare.
  **Nota Pages**: i 404 personalizzati funzionano per URL sotto la radice del
  sito; la shell in `/aikido-app/` usa asset assoluti `/aikido-app/...`, quindi
  la sottocartella nativa Pages (branch/path) è supportata, mentre un dominio
  di progetto_root dedicato andrebbe testato in collaudo.

## Struttura

```
src/
├── model/        # tipi + catalogo incorporato (da seed) + correzione quiz
├── store/        # storage, validazione, repository async, export/import
├── state/        # ProfileContext + guardia RequireProfile
├── components/   # AppShell, UI (invariata), layout
├── lib/          # belt, format, useDocumentTitle, errori robusti
├── pages/        # Landing, Onboarding, 404
│   └── app/      # dashboard, tecniche, glossario, diario, quiz, profilo
└── test/         # setup + harness condiviso
scripts/
├── avvia-statico.sh     # dev server porta 5174
├── verifica-statica.sh  # typecheck + test + build + audit zero-backend
└── postbuild.mjs        # genera dist/404.html e dist/.nojekyll
```

## Bottom nav mobile (fix collaudo 320px)

Con 7 voci la barra non comprime più le etichette: `overflow-x:auto` con
`overscroll-behavior-x:contain` (il documento non trabocca mai), item
`flex:1 0 auto` da minimo 72px, touch target 60px, mask ai bordi quando la
barra è scrollabile (`data-scrollable` messo dal componente) e voce attiva
riportata in vista al cambio route con `scrollTo({ left })` sulla barra —
solo asse orizzontale, zero rischio di scroll verticale o furto di focus
(al mount/ deep link il posizionamento è istantaneo; poi animato, con
rispetto di `prefers-reduced-motion`). Verificato headless a 320/360/390:
0 sovrapposizioni, 0 etichette troncate, active sempre in vista.

## Limiti noti (da collaudare in browser)

- I dati non sono sincronizzati: cambio browser/disattivate-storage = archivio nuovo.
- Le risposte dei quiz sono ispezionabili nel bundle (vedi sopra).
- Su browser con storage bloccato l'app è volatile per design: avviso in UI,
  nessuna scrittura persistente.
- Su GitHub Pages i deep link dipendono dal fallback `404.html`: da verificare
  in pubblicazione reale (la regola Pages cambia fra radice e sottocartella).
- Nessun Lighthouse audit eseguito contro un URL pubblicato (variante non pubblicata).
