// Catalogo locale Aikidō no Michi — generato dal seed validato della versione
// full-stack (aikido-app/backend/seed.py) il 2026-12-09. Non è autenticato né
// raggiungibile via rete: è dato statico incorporato nel bundle.
//
// Contenuti: 7 cinture, 14 tecniche, 40 termini di glossario, 3 quiz (5/5/4
// domande) con risposte corrette e spiegazioni. Le risposte dei quiz sono
// ispezionabili nel bundle: in un'app statica NON sono segreti, sono contenuto
// didattico.

import type { QuizContent, BeltCatalogEntry, GlossaryTerm, Technique } from './types'

export const BELTS: BeltCatalogEntry[] = [
  {
    "id": "6kyu",
    "name": "6° Kyu",
    "color": "Bianca",
    "position": 1,
    "description": "Primo approccio al tatami: si impara a cadere, a salutare e a muoversi in hanmi.",
    "hex": "#F4F1EA"
  },
  {
    "id": "5kyu",
    "name": "5° Kyu",
    "color": "Bianca con puntale",
    "position": 2,
    "description": "Consolidamento di ukemi e prime immobilizzazioni guidate dal compagno.",
    "hex": "#EAE3D4"
  },
  {
    "id": "4kyu",
    "name": "4° Kyu",
    "color": "Azzurra",
    "position": 3,
    "description": "Tecniche di base fluide: ikkyo, shihonage e movimenti di tai-sabaki.",
    "hex": "#8FB6CE"
  },
  {
    "id": "3kyu",
    "name": "3° Kyu",
    "color": "Verde",
    "position": 4,
    "description": "Proiezioni più ampie e lavoro a coppia con attacchi multipli coordinati.",
    "hex": "#9DBE8F"
  },
  {
    "id": "2kyu",
    "name": "2° Kyu",
    "color": "Marrone",
    "position": 5,
    "description": "Raffinamento di leve e tempi; inizio del lavoro con armi di legno.",
    "hex": "#9A7B5F"
  },
  {
    "id": "1kyu",
    "name": "1° Kyu",
    "color": "Marrone scuro",
    "position": 6,
    "description": "Revisione completa del programma: fluidità, centratura e capacità di guidare uke.",
    "hex": "#6E5140"
  },
  {
    "id": "shodan",
    "name": "Shodan",
    "color": "Nera",
    "position": 7,
    "description": "Primo grado dan: studio autonomo, responsabilità verso i più esperti e i principianti.",
    "hex": "#2B2B2B"
  }
]

export const TECHNIQUES: Technique[] = [
  {
    "id": "ikkyo",
    "name": "Ikkyo",
    "kanji": "一教",
    "category": "immobilizzazione",
    "subtitle": "Prima lezione: controllo di spalla e polso",
    "description": "Lezione fondamentale in cui, accompagnando il braccio di uke sopra la testa, si crea una leva dolce su spalla e polso che porta il compagno al suolo in controllo prono.",
    "tip": "Lavora con il peso del corpo, non con la forza delle braccia: tieni i gomiti bassi e resta in hanmi.",
    "steps": [
      "Entra in irimi incrociando il passo avanzato verso l'angolo esterno.",
      "Separa il polso di uke con te-gatame e alza il suo braccio sopra la testa.",
      "Estendi le braccia a Y e abbassa il baricentro accompagnando il gomito.",
      "Accompagna uke prono e chiudi il controllo con una pressione costante."
    ],
    "belt_levels": [
      "6kyu",
      "5kyu",
      "4kyu"
    ]
  },
  {
    "id": "nikyo",
    "name": "Nikyo",
    "kanji": "二教",
    "category": "immobilizzazione",
    "subtitle": "Seconda lezione: leva sul polso in rotazione",
    "description": "Controllo che usa una doppia presa sui polsi con rotazione pronatoria: il dolore moderato guida uke in cerchio fino al suolo senza bisogno di forza.",
    "tip": "Le due mani formano un'unica leva: se stringi troppo, uke resiste; se coordini i fianchi, segue da solo.",
    "steps": [
      "Blocca il polso attaccato con la mano superiore e appoggia l'altra sul secondo polso.",
      "Ruota entrambi i polsi verso l'esterno mantenendo il contatto continuo.",
      "Cammina in cerchio attorno a uke piegandogli il braccio verso il fianco.",
      "Depositalo prono mantenendo la leva fino al controllo finale."
    ],
    "belt_levels": [
      "5kyu",
      "4kyu",
      "3kyu"
    ]
  },
  {
    "id": "sankyo",
    "name": "Sankyo",
    "kanji": "三教",
    "category": "immobilizzazione",
    "subtitle": "Terza lezione: torsione a chiave del polso",
    "description": "Il polso di uke viene portato in posizione di kote-hineri, una rotazione a chiave dell'avambraccio: la leva verticale lo costringe a rannicchiarsi e a seguire il movimento.",
    "tip": "Immagina di girare una maniglia: piccolo arco, asse costante, pressione lenta.",
    "steps": [
      "Cattura il polso e ruotalo con il mignolo verso il basso.",
      "Alza la leva portandola davanti all'orecchio di uke.",
      "Avanza in tenkan mantenendo la torsione costante.",
      "Abbassa lungo la linea verticale e controlla prono."
    ],
    "belt_levels": [
      "4kyu",
      "3kyu",
      "2kyu"
    ]
  },
  {
    "id": "yonkyo",
    "name": "Yonkyo",
    "kanji": "四教",
    "category": "immobilizzazione",
    "subtitle": "Quarta lezione: pressione sul nervo radiale dell'avambraccio",
    "description": "Controllo che unisce la leva di nikyo a una pressione sul lato interno dell'avambraccio (punto di pressione), efficace per guidare uke al suolo o in piedi.",
    "tip": "La pressione va dosata: in un dojo principianti è sufficiente il contatto, non il dolore.",
    "steps": [
      "Inserisci il pollice di tori sul lato interno del polso di uke.",
      "Fissa la presa con le quattro dita sopra e il pollice sotto.",
      "Avanza ruotando i fianchi e alza leggermente la leva.",
      "Guida uke dove desideri mantenendo il contatto continuo."
    ],
    "belt_levels": [
      "3kyu",
      "2kyu"
    ]
  },
  {
    "id": "udegarami",
    "name": "Ude-garami",
    "kanji": "腕絡み",
    "category": "immobilizzazione",
    "subtitle": "Avvolgimento del braccio",
    "description": "Tori intreccia il proprio braccio attorno a quello di uke formando una vite naturale: ruotando il busto, il groviglio si tendere e uke viene proiettato senza leva dolorosa.",
    "tip": "L'avvolgimento nasce dal centro del corpo: se giri solo il braccio, la vite si apre.",
    "steps": [
      "Incrocia il tuo braccio sotto quello di uke dopo averne deviato l'attacco.",
      "Fissa la sua mano o il suo polso contro il tuo fianco.",
      "Ruota il busto nella direzione dell'intreccio.",
      "Estendi l'asse e accompagna la proiezione laterale."
    ],
    "belt_levels": [
      "3kyu",
      "2kyu",
      "shodan"
    ]
  },
  {
    "id": "kotegaeshi",
    "name": "Kote-gaeshi",
    "kanji": "小手返し",
    "category": "proiezione",
    "subtitle": "Rotazione inversa del polso",
    "description": "Tori intercetta l'attacco, ruota il polso di uke verso l'esterno in un ampio movimento circolare e lo proietta o lo immobilizza a seconda della distanza.",
    "tip": "Segui l'energia dell'attacco invece di fermarla: il cerchio fa tutto il lavoro.",
    "steps": [
      "Entra lateralmente deviando l'attacco con ikkyo-morote.",
      "Cattura entrambe le mani di uke e ruota il polso verso il suo gomito.",
      "Abbassati in un ampio arco discendente.",
      "A terra, aggiusta la leva e chiudi il controllo."
    ],
    "belt_levels": [
      "4kyu",
      "3kyu",
      "1kyu"
    ]
  },
  {
    "id": "shihonage",
    "name": "Shiho-nage",
    "kanji": "四方投げ",
    "category": "proiezione",
    "subtitle": "Proiezione nelle quattro direzioni",
    "description": "Dopo aver portato il braccio di uke dietro la spalla come una spada caricata, tori piega le ginocchia e lo rilascia in diagonale, proiettandolo alle proprie spalle.",
    "tip": "Il pugno di uke deve scivolare vicino alla tua spalla: se resta lontano, perdi la leva.",
    "steps": [
      "Afferra il polso e il gomito di uke e sali con il braccio oltre la tua spalla.",
      "Entra in tenkan sotto il suo braccio ruotando di 180 gradi.",
      "Carica la posizione con il gomito alto e il peso sulle gambe.",
      "Estendi verso il basso in diagonale e rilascia la proiezione."
    ],
    "belt_levels": [
      "5kyu",
      "4kyu",
      "3kyu"
    ]
  },
  {
    "id": "kaitenage",
    "name": "Kaiten-nage",
    "kanji": "回転投げ",
    "category": "proiezione",
    "subtitle": "Proiezione a rotazione",
    "description": "Variante di shihonage eseguita in coppia sul posto: tori ruota il proprio busto facendo roteare uke attorno a sé, come una giostra, e lo posiziona al suolo.",
    "tip": "Ruota attorno al tuo asse verticale, non in avanti: il piede posteriore resta un perno.",
    "steps": [
      "Carica il braccio di uke dietro la spalla come nello shihonage.",
      "Abbassati sulle ginocchia unendo i palmi davanti a te.",
      "Ruota il busto di 180 gradi trascinando uke nel cerchio.",
      "Risali accompagnando la spalla di uke verso il tatami."
    ],
    "belt_levels": [
      "3kyu",
      "2kyu"
    ]
  },
  {
    "id": "iriminage",
    "name": "Irimi-nage",
    "kanji": "入身投げ",
    "category": "proiezione",
    "subtitle": "Proiezione con entrata profonda",
    "description": "Tori entra con un passo deciso oltre l'attacco, devia il braccio di uke lungo la propria schiena e chiude il percorso della proiezione finendo dietro le sue spalle.",
    "tip": "Entra profondo: la potenza della proiezione è nel passo, non nella spinta delle braccia.",
    "steps": [
      "All'attacco, avanza con un ampio passo diagonale dentro la guardia.",
      "Guida il braccio di uke lungo il tuo fianco posteriore.",
      "Completa l'entrata ruotando i fianchi oltre la sua spalla.",
      "Chiudi con le mani sul suo gomito e sulla spalla accompagnando la caduta."
    ],
    "belt_levels": [
      "2kyu",
      "1kyu",
      "shodan"
    ]
  },
  {
    "id": "aiki-ken",
    "name": "Aiki-ken",
    "kanji": "合気剣",
    "category": "armi",
    "subtitle": "Fondamenti della spada armoniosa",
    "description": "Lavoro individuale e a coppia con il bokken: suburi, tagli shomen e yokomen, esquive. Educa la postura della spada, la distanza e la linea del taglio.",
    "tip": "La spada è un'estensione delle braccia: tieni la punta viva e le spalle basse.",
    "steps": [
      "Assumi chudan-no-kamae con il bokken davanti al centro.",
      "Esegui suburi shomen con taglio verticale controllato.",
      "Aggiungi yokomen-uchi in diagonale ruotando dai fianchi.",
      "Combina tai-sabaki e parata sul taglio del compagno."
    ],
    "belt_levels": [
      "2kyu",
      "1kyu"
    ]
  },
  {
    "id": "aiki-jo",
    "name": "Aiki-jo",
    "kanji": "合気杖",
    "category": "armi",
    "subtitle": "Fondamenti del bastone armonioso",
    "description": "Trenta movimenti base con il jo: attacchi di punta, colpi, parate e rotazioni. Allena la gestione della distanza lunga e la continuità del movimento.",
    "tip": "Ruota il jo attorno alle mani, non attorno al corpo: le due estremità lavorano sempre.",
    "steps": [
      "Impugna il jo con le mani divise e l'asse inclinato.",
      "Esegui hasso-gamae frontali e laterali.",
      "Prosegui con colpi tsuki e uchikomi binari.",
      "Chiudi con rotazioni continue del bastone attorno alle mani."
    ],
    "belt_levels": [
      "1kyu",
      "shodan"
    ]
  },
  {
    "id": "jodori",
    "name": "Jo-dori",
    "kanji": "杖取り",
    "category": "armi",
    "subtitle": "Disarmo del bastone",
    "description": "Sequenza a coppia in cui uke attacca con il jo e tori, entrato nella guardia, neutralizza il colpo e sottrae il bastone per immobilizzare uke. Sintesi di tutti i principi applicati alle armi.",
    "tip": "Non tirare il bastone: togli la presa alle mani di uke muovendo il suo corpo.",
    "steps": [
      "Accogli l'attacco spostandoti sulla linea tangenziale.",
      "Devia il jo con una mano e proteggi la tua testa con l'altra.",
      "Ruota il polso di uke che impugna il bastone.",
      "Sottrai il jo e chiudi in osae immobilizzando."
    ],
    "belt_levels": [
      "shodan"
    ]
  },
  {
    "id": "mae-ukemi",
    "name": "Mae-ukemi",
    "kanji": "前受け身",
    "category": "ukemi",
    "subtitle": "Capovolta in avanti protetta",
    "description": "Rotolamento frontale che protegge il capo e gli organi: la mano tocca terra a mazzapicchio, il mento cerca il petto e la schiena curva distribuisce l'impatto.",
    "tip": "Batti il palmo aperto a fine rotolamento: è il tuo airbag acustico e protegge i polsi.",
    "steps": [
      "Cammina in affondo e inclina il busto oltre il ginocchio avanzato.",
      "Appoggia la mano a cucchiaio sotto la spalla opposta.",
      "Porta il mento al petto e piega la schiena a arco.",
      "Ruota sulla spalla e risali senza appoggiare il ginocchio."
    ],
    "belt_levels": [
      "6kyu",
      "5kyu"
    ]
  },
  {
    "id": "yoko-ukemi",
    "name": "Yoko-ukemi",
    "kanji": "横受け身",
    "category": "ukemi",
    "subtitle": "Caduta laterale di sicurezza",
    "description": "La caduta più usata nelle proiezioni: si scivola lateralmente con il braccio basso che percuote il tatami, il corpo compatto e la testa che non tocca mai il suolo.",
    "tip": "Ruota il busto mentre cadi: atterra sull'avambraccio e sulla schiena laterale, mai sul fianco nudo.",
    "steps": [
      "Unisci i piedi e lascia partire la spinta della proiezione.",
      "Piega il busto di lato e chiudi il mento.",
      "Percuoti il tatami con l'avambraccio aperto.",
      "Raccogli le gambe al petto e risali in hanmi."
    ],
    "belt_levels": [
      "6kyu",
      "5kyu",
      "4kyu"
    ]
  }
]

export const GLOSSARY: GlossaryTerm[] = [
  {
    "id": "aikido",
    "term": "Aikido",
    "kanji": "合気道",
    "pronunciation": "ai-ki-dò",
    "translation": "Via dell'armonia con l'energia vitale: arte marziale fondata da Morihei Ueshiba.",
    "category": "filosofia"
  },
  {
    "id": "ai",
    "term": "Ai",
    "kanji": "合",
    "pronunciation": "a-i",
    "translation": "Armonia, incontro, accordo: unire la propria forza a quella dell'altro senza scontrarsi.",
    "category": "filosofia"
  },
  {
    "id": "ki",
    "term": "Ki",
    "kanji": "気",
    "pronunciation": "ki",
    "translation": "Energia vitale, respiro, intenzione: il flusso che si apprende a guidare.",
    "category": "filosofia"
  },
  {
    "id": "do",
    "term": "Do",
    "kanji": "道",
    "pronunciation": "dò",
    "translation": "Via, cammino: la disciplina come percorso di crescita continua.",
    "category": "filosofia"
  },
  {
    "id": "dojo",
    "term": "Dojo",
    "kanji": "道場",
    "pronunciation": "dò-djò",
    "translation": "Luogo della Via: la sala di allenamento con il tatami.",
    "category": "pratica"
  },
  {
    "id": "sensei",
    "term": "Sensei",
    "kanji": "先生",
    "pronunciation": "sen-sèi",
    "translation": "Maestro: letteralmente 'colui che è nato prima' sul cammino.",
    "category": "ruoli"
  },
  {
    "id": "sempai",
    "term": "Sempai",
    "kanji": "先輩",
    "pronunciation": "sem-pai",
    "translation": "Compagno più anziano per grado o per esperienza di pratica.",
    "category": "ruoli"
  },
  {
    "id": "kohai",
    "term": "Kohai",
    "kanji": "後輩",
    "pronunciation": "ko-hai",
    "translation": "Compagno più giovane: da accogliere e accompagnare.",
    "category": "ruoli"
  },
  {
    "id": "uke",
    "term": "Uke",
    "kanji": "受け",
    "pronunciation": "u-kè",
    "translation": "Chi riceve la tecnica e cade: ruolo attivo quanto quello di chi esegue.",
    "category": "ruoli"
  },
  {
    "id": "nage",
    "term": "Nage",
    "kanji": "投げ",
    "pronunciation": "na-gè",
    "translation": "Chi esegue la proiezione.",
    "category": "ruoli"
  },
  {
    "id": "tori",
    "term": "Tori",
    "kanji": "取り",
    "pronunciation": "tò-ri",
    "translation": "Chi 'prende', cioè conduce la tecnica sul compagno.",
    "category": "ruoli"
  },
  {
    "id": "rei",
    "term": "Rei",
    "kanji": "礼",
    "pronunciation": "rè-i",
    "translation": "Saluto: apre e chiude ogni sessione, segna il rispetto reciproco.",
    "category": "etichetta"
  },
  {
    "id": "ritsurei",
    "term": "Ritsurei",
    "kanji": "立礼",
    "pronunciation": "rit-su-rè-i",
    "translation": "Saluto in piedi dalla posizione di attesa.",
    "category": "etichetta"
  },
  {
    "id": "zarei",
    "term": "Zarei",
    "kanji": "座礼",
    "pronunciation": "za-rè-i",
    "translation": "Saluto in ginocchio (seiza) verso il kamiza e il maestro.",
    "category": "etichetta"
  },
  {
    "id": "seiza",
    "term": "Seiza",
    "kanji": "正座",
    "pronunciation": "sèi-za",
    "translation": "Seduta formale in ginocchio usata per spiegare e salutare.",
    "category": "etichetta"
  },
  {
    "id": "kamiza",
    "term": "Kamiza",
    "kanji": "神座",
    "pronunciation": "ka-mì-za",
    "translation": "Parete d'onore del dojo, verso cui si rivolge il saluto.",
    "category": "etichetta"
  },
  {
    "id": "gi",
    "term": "Gi",
    "kanji": "着",
    "pronunciation": "gì",
    "translation": "Uniforme di cotone rinforzato per la pratica.",
    "category": "abbigliamento"
  },
  {
    "id": "hakama",
    "term": "Hakama",
    "kanji": "袴",
    "pronunciation": "ha-ka-ma",
    "translation": "Larghi pantaloni plissettati neri o blu indossati dai gradi dan.",
    "category": "abbigliamento"
  },
  {
    "id": "obi",
    "term": "Obi",
    "kanji": "帯",
    "pronunciation": "ò-bi",
    "translation": "Cintura che indica il grado raggiunto.",
    "category": "abbigliamento"
  },
  {
    "id": "hanmi",
    "term": "Hanmi",
    "kanji": "半身",
    "pronunciation": "han-mi",
    "translation": "Postura frontale-obliqua: si presenta al compagno il profilo minimo.",
    "category": "movimento"
  },
  {
    "id": "shizentai",
    "term": "Shizentai",
    "kanji": "自然体",
    "pronunciation": "sci-zen-tai",
    "translation": "Postura naturale e pronta, con il peso distribuito.",
    "category": "movimento"
  },
  {
    "id": "tai-sabaki",
    "term": "Tai-sabaki",
    "kanji": "体捌き",
    "pronunciation": "tai-sa-ba-ki",
    "translation": "Movimento rotatorio del corpo che sposta dalla linea dell'attacco.",
    "category": "movimento"
  },
  {
    "id": "irimi",
    "term": "Irimi",
    "kanji": "入り身",
    "pronunciation": "i-ri-mi",
    "translation": "Entrata: passo profondo che porta dietro l'avversario.",
    "category": "movimento"
  },
  {
    "id": "tenkan",
    "term": "Tenkan",
    "kanji": "転換",
    "pronunciation": "ten-kan",
    "translation": "Conversione: pivot di 180 gradi sull'avampiede posteriore.",
    "category": "movimento"
  },
  {
    "id": "awase",
    "term": "Awase",
    "kanji": "合わせ",
    "pronunciation": "a-wa-sè",
    "translation": "Unire i tempi: sincronizzarsi sul ritmo dell'attacco.",
    "category": "principi"
  },
  {
    "id": "musubi",
    "term": "Musubi",
    "kanji": "結び",
    "pronunciation": "mu-su-bi",
    "translation": "Connessione: il legame non interrotto tra tori e uke.",
    "category": "principi"
  },
  {
    "id": "kotodama",
    "term": "Kotodama",
    "kanji": "言霊",
    "pronunciation": "ko-to-da-ma",
    "translation": "Spirito delle parole: per il fondatore suono e intenzione plasmano l'energia.",
    "category": "filosofia"
  },
  {
    "id": "zanshin",
    "term": "Zanshin",
    "kanji": "残心",
    "pronunciation": "zan-sin",
    "translation": "Attenzione residua: presenza vigile anche dopo la fine della tecnica.",
    "category": "principi"
  },
  {
    "id": "tsuki",
    "term": "Tsuki",
    "kanji": "突き",
    "pronunciation": "tsu-ki",
    "translation": "Spinta diretta, tipicamente al ventre o al viso.",
    "category": "attacchi"
  },
  {
    "id": "shomen-uchi",
    "term": "Shomen-uchi",
    "kanji": "正面打ち",
    "pronunciation": "scio-men u-chi",
    "translation": "Colpo verticale al capo, come il taglio di una spada.",
    "category": "attacchi"
  },
  {
    "id": "yokomen-uchi",
    "term": "Yokomen-uchi",
    "kanji": "横面打ち",
    "pronunciation": "yo-ko-men u-chi",
    "translation": "Colpo diagonale alla tempia o alla spalla.",
    "category": "attacchi"
  },
  {
    "id": "grab-dori",
    "term": "Katate-dori",
    "kanji": "片手取り",
    "pronunciation": "ka-ta-tè dò-ri",
    "translation": "Presa di un solo polso: l'attacco di partenza più studiato.",
    "category": "attacchi"
  },
  {
    "id": "jo",
    "term": "Jo",
    "kanji": "杖",
    "pronunciation": "djo",
    "translation": "Bastone di legno lungo circa 128 cm.",
    "category": "armi"
  },
  {
    "id": "ken",
    "term": "Ken",
    "kanji": "剣",
    "pronunciation": "ken",
    "translation": "Spada: nella pratica si usa il bokken di legno.",
    "category": "armi"
  },
  {
    "id": "bokken",
    "term": "Bokken",
    "kanji": "木剣",
    "pronunciation": "bok-ken",
    "translation": "Spada di legno per il lavoro sicuro a coppia.",
    "category": "armi"
  },
  {
    "id": "suburi",
    "term": "Suburi",
    "kanji": "素振り",
    "pronunciation": "su-bu-ri",
    "translation": "Tagli ripetuti da soli per educare la linea della spada.",
    "category": "armi"
  },
  {
    "id": "kamae",
    "term": "Kamae",
    "kanji": "構え",
    "pronunciation": "ka-ma-è",
    "translation": "Postura d'attesa con arma o a mani nude.",
    "category": "armi"
  },
  {
    "id": "waza",
    "term": "Waza",
    "kanji": "技",
    "pronunciation": "uà-za",
    "translation": "Tecnica: ogni forma di controllo o proiezione.",
    "category": "pratica"
  },
  {
    "id": "kata",
    "term": "Kata",
    "kanji": "形",
    "pronunciation": "kà-ta",
    "translation": "Forma ripetuta che conserva la tecnica nella sua struttura.",
    "category": "pratica"
  },
  {
    "id": "randori",
    "term": "Randori",
    "kanji": "乱取り",
    "pronunciation": "ran-dò-ri",
    "translation": "Pratica libera contro più attacchi simultanei.",
    "category": "pratica"
  }
]

export const QUIZZES: QuizContent[] = [
  {
    "id": "quiz-fondamenti",
    "title": "Fondamenti dell'Aikido",
    "level": "principianti",
    "description": "Le basi: storia, luoghi, ruoli e principio guida della disciplina.",
    "questions": [
      {
        "id": "q-f1",
        "prompt": "Cosa significa letteralmente «Aikido»?",
        "explanation": "Ai (armonia) + ki (energia vitale) + do (via): il cammino per armonizzarsi con l'energia.",
        "options": [
          {
            "id": "q-f1-a",
            "text": "Via dell'armonia con l'energia vitale",
            "correct": true
          },
          {
            "id": "q-f1-b",
            "text": "Via della mano vuota",
            "correct": false
          },
          {
            "id": "q-f1-c",
            "text": "Arte del duello rituale",
            "correct": false
          },
          {
            "id": "q-f1-d",
            "text": "Disciplina della competizione leale",
            "correct": false
          }
        ]
      },
      {
        "id": "q-f2",
        "prompt": "Chi è considerato il fondatore dell'Aikido?",
        "explanation": "Morihei Ueshiba (1883-1969) sviluppò l'arte dalle scuole di ju-jutsu e ken-jutsu studiate.",
        "options": [
          {
            "id": "q-f2-a",
            "text": "Jigoro Kano",
            "correct": false
          },
          {
            "id": "q-f2-b",
            "text": "Gichin Funakoshi",
            "correct": false
          },
          {
            "id": "q-f2-c",
            "text": "Morihei Ueshiba",
            "correct": true
          },
          {
            "id": "q-f2-d",
            "text": "Takeda Sokaku",
            "correct": false
          }
        ]
      },
      {
        "id": "q-f3",
        "prompt": "Che cos'è il dojo?",
        "explanation": "Dojo è il 'luogo della via': la sala tatami dove si pratica e si condivide l'etichetta.",
        "options": [
          {
            "id": "q-f3-a",
            "text": "La sala di allenamento",
            "correct": true
          },
          {
            "id": "q-f3-b",
            "text": "Il saluto iniziale",
            "correct": false
          },
          {
            "id": "q-f3-c",
            "text": "La divisa di cotone",
            "correct": false
          },
          {
            "id": "q-f3-d",
            "text": "Il grado del maestro",
            "correct": false
          }
        ]
      },
      {
        "id": "q-f4",
        "prompt": "Nella pratica a coppia, chi è uke?",
        "explanation": "Uke è la persona che riceve la tecnica: cade in sicurezza e permette all'altro di studiare.",
        "options": [
          {
            "id": "q-f4-a",
            "text": "Chi esegue la proiezione",
            "correct": false
          },
          {
            "id": "q-f4-b",
            "text": "Chi riceve la tecnica",
            "correct": true
          },
          {
            "id": "q-f4-c",
            "text": "Chi arbitra l'incontro",
            "correct": false
          },
          {
            "id": "q-f4-d",
            "text": "Chi tiene il tempo musicale",
            "correct": false
          }
        ]
      },
      {
        "id": "q-f5",
        "prompt": "Quale elemento distingue l'Aikido dagli sport da combattimento?",
        "explanation": "L'Aikido non ammette gare: si studia in cooperazione, proteggendo anche chi attacca.",
        "options": [
          {
            "id": "q-f5-a",
            "text": "L'assenza di competizione e la ricerca dell'armonia",
            "correct": true
          },
          {
            "id": "q-f5-b",
            "text": "La ricerca del knock-out",
            "correct": false
          },
          {
            "id": "q-f5-c",
            "text": "L'uso esclusivo di percussioni",
            "correct": false
          },
          {
            "id": "q-f5-d",
            "text": "Il punteggio ai punti",
            "correct": false
          }
        ]
      }
    ]
  },
  {
    "id": "quiz-tecniche",
    "title": "Tecniche e categorie",
    "level": "intermedio",
    "description": "Riconoscere immobilizzazioni, proiezioni, armi e cadute.",
    "questions": [
      {
        "id": "q-t1",
        "prompt": "A quale categoria appartiene ikkyo?",
        "explanation": "Ikkyo è la prima delle lezioni di controllo: una leva dolce su spalla e polso.",
        "options": [
          {
            "id": "q-t1-a",
            "text": "Immobilizzazione",
            "correct": true
          },
          {
            "id": "q-t1-b",
            "text": "Proiezione",
            "correct": false
          },
          {
            "id": "q-t1-c",
            "text": "Lavoro con le armi",
            "correct": false
          },
          {
            "id": "q-t1-d",
            "text": "Caduta",
            "correct": false
          }
        ]
      },
      {
        "id": "q-t2",
        "prompt": "Che cosa significa shihonage?",
        "explanation": "Shihonage = proiezione nelle quattro direzioni: il braccio di uke viene caricato dietro la spalla.",
        "options": [
          {
            "id": "q-t2-a",
            "text": "Ritorno del polso",
            "correct": false
          },
          {
            "id": "q-t2-b",
            "text": "Proiezione nelle quattro direzioni",
            "correct": true
          },
          {
            "id": "q-t2-c",
            "text": "Entrata sul fianco",
            "correct": false
          },
          {
            "id": "q-t2-d",
            "text": "Prima tecnica del maestro",
            "correct": false
          }
        ]
      },
      {
        "id": "q-t3",
        "prompt": "Quale articolazione controlla principalmente kotegaeshi?",
        "explanation": "Kote = polso/mano: kotegaeshi ruota il polso di uke verso l'esterno.",
        "options": [
          {
            "id": "q-t3-a",
            "text": "Il polso",
            "correct": true
          },
          {
            "id": "q-t3-b",
            "text": "La caviglia",
            "correct": false
          },
          {
            "id": "q-t3-c",
            "text": "Il ginocchio",
            "correct": false
          },
          {
            "id": "q-t3-d",
            "text": "Il collo",
            "correct": false
          }
        ]
      },
      {
        "id": "q-t4",
        "prompt": "Quale di queste voci appartiene alla categoria armi?",
        "explanation": "Aiki-jo è il lavoro fondamentale con il bastone; le altre sono cadute, posture o leve.",
        "options": [
          {
            "id": "q-t4-a",
            "text": "Mae-ukemi",
            "correct": false
          },
          {
            "id": "q-t4-b",
            "text": "Aiki-jo",
            "correct": true
          },
          {
            "id": "q-t4-c",
            "text": "Hanmi",
            "correct": false
          },
          {
            "id": "q-t4-d",
            "text": "Irimi",
            "correct": false
          }
        ]
      },
      {
        "id": "q-t5",
        "prompt": "Perché si allenano le cadute (ukemi) prima delle tecniche?",
        "explanation": "Saper cadere protegge il corpo e rende possibile uno studio intenso e sicuro.",
        "options": [
          {
            "id": "q-t5-a",
            "text": "Per proteggere il corpo e rendere sicura la pratica",
            "correct": true
          },
          {
            "id": "q-t5-b",
            "text": "Per stancare prima il compagno",
            "correct": false
          },
          {
            "id": "q-t5-c",
            "text": "Per guadagnare punti",
            "correct": false
          },
          {
            "id": "q-t5-d",
            "text": "Solo per i bambini",
            "correct": false
          }
        ]
      }
    ]
  },
  {
    "id": "quiz-glossario",
    "title": "Glossario essenziale",
    "level": "avanzato",
    "description": "Termini giapponesi: postura, etichetta, principi e armi.",
    "questions": [
      {
        "id": "q-g1",
        "prompt": "Che postura indica «hanmi»?",
        "explanation": "Hanmi = mezzo corpo: posizione triangolare che presenta il profilo minimo.",
        "options": [
          {
            "id": "q-g1-a",
            "text": "Una guardia con il jo",
            "correct": false
          },
          {
            "id": "q-g1-b",
            "text": "Un saluto in ginocchio",
            "correct": false
          },
          {
            "id": "q-g1-c",
            "text": "Una postura obliqua di profilo",
            "correct": true
          },
          {
            "id": "q-g1-d",
            "text": "Una presa al polso",
            "correct": false
          }
        ]
      },
      {
        "id": "q-g2",
        "prompt": "Che cosa esprime «rei», il saluto?",
        "explanation": "Rei racchiude gratitudine, rispetto e disponibilità allo studio comune.",
        "options": [
          {
            "id": "q-g2-a",
            "text": "Rispetto, gratitudine e inizio/termine della pratica",
            "correct": true
          },
          {
            "id": "q-g2-b",
            "text": "Una richiesta di combattimento",
            "correct": false
          },
          {
            "id": "q-g2-c",
            "text": "Un errore corretto",
            "correct": false
          },
          {
            "id": "q-g2-d",
            "text": "Un inchino dovuto solo al maestro",
            "correct": false
          }
        ]
      },
      {
        "id": "q-g3",
        "prompt": "Che cos'è il kotodama?",
        "explanation": "Il 'suono creatore delle parole': concetto caro al fondatore, legato a sillabe e intenzione.",
        "options": [
          {
            "id": "q-g3-a",
            "text": "Un tipo di bokken",
            "correct": false
          },
          {
            "id": "q-g3-b",
            "text": "Il principio creatore della parola e del suono",
            "correct": true
          },
          {
            "id": "q-g3-c",
            "text": "Una sequenza di colpi di jo",
            "correct": false
          },
          {
            "id": "q-g3-d",
            "text": "Un esercizio respiratorio",
            "correct": false
          }
        ]
      },
      {
        "id": "q-g4",
        "prompt": "Qual è la differenza tra ken e jo?",
        "explanation": "Ken indica la spada (in dojo si usa il bokken), jo il bastone lungo.",
        "options": [
          {
            "id": "q-g4-a",
            "text": "Ken è il bastone, jo è il pugnale",
            "correct": false
          },
          {
            "id": "q-g4-b",
            "text": "Sono due nomi della stessa arma",
            "correct": false
          },
          {
            "id": "q-g4-c",
            "text": "Ken è la spada, jo è il bastone",
            "correct": true
          },
          {
            "id": "q-g4-d",
            "text": "Entrambi indicano il tappetino",
            "correct": false
          }
        ]
      }
    ]
  }
]
