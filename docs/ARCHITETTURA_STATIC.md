# Aikido App — Variante statica

## Obiettivo

Variante frontend-only di Aikidō no Michi che funziona con un qualsiasi server statico locale e può essere pubblicata su GitHub Pages. La versione full-stack in `aikido-app/` resta intatta.

## Vincoli

- Nessuna directory backend, API, cookie di sessione, richiesta HTTP applicativa o servizio esterno.
- Font e asset locali, nessun CDN.
- Brand visibile: Aikidō no Michi, logo 合 rosso e sottotitolo LA VIA DELL'ARMONIA.
- Nome tecnico progetto: Aikido App; package: `aikido-app-static`.
- Repository Git locale separato; nessuna pubblicazione senza conferma finale.

## Dati

- Catalogo incorporato nel bundle: 7 cinture, 14 tecniche, 40 termini, 3 quiz da 5/5/4 domande, derivato dal seed corretto della versione full-stack.
- Profilo singolo locale senza email/password e senza fingere autenticazione reale.
- Diario e tentativi quiz in uno storage browser versionato, preferibilmente un unico documento localStorage con chiave `aikido-app:data:v1` e validazione delle importazioni.
- Statistiche calcolate dagli stessi dati locali dopo ogni operazione.
- Esportazione JSON e importazione con anteprima/conferma, schema versionato, messaggi di errore sicuri e nessuna esecuzione di contenuti.
- Reset dati solo dopo conferma esplicita nell'UI.
- Le risposte dei quiz sono elaborate nel client: documentare che sono ispezionabili e non segrete.

## UX

- Sostituire login/registrazione con onboarding profilo locale; niente campi password o false sessioni.
- Protezione delle route `/app` basata sulla sola presenza del profilo locale.
- Conservare dashboard, tecniche/filtri/dettaglio, glossario/ricerca, CRUD diario, quiz/risultati e profilo base.
- Profilo con modifica nome/cintura, export/import e reset.
- Conservare design, accessibilità, responsive, lazy route e title.
- Nessun messaggio che affermi che i dati sono sul server o sincronizzati: spiegare chiaramente che restano nel browser.

## Build e GitHub Pages

- Vite base `/aikido-app/` e React Router basename coerente.
- Locale su porta 5174, URL `/aikido-app/`.
- Build `dist/` statica con `404.html` uguale alla shell SPA e `.nojekyll`.
- Workflow GitHub Actions per Pages incluso ma inattivo finché non verrà pubblicato.
- Nessuna source map.
- Script di avvio/verifica aggiornati per la sola variante statica.

## Test richiesti

- Unit test del repository locale: profilo, CRUD diario, statistiche, quiz, serializzazione/versionamento, import valido/invalido/reset.
- Test componenti essenziali e onboarding/protezione profilo.
- Test e build finali, poi collaudo browser completo dell'orchestratore.
