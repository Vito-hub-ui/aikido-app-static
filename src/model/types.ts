// Tipi di dominio della variante statica. Nessuna origine HTTP: gli stessi
// shape dei dati sono ora prodotti dal catalogo incorporato (sola lettura) o
// dallo storage locale nel browser (scrittura).

export type BeltLevel = '6kyu' | '5kyu' | '4kyu' | '3kyu' | '2kyu' | '1kyu' | 'shodan'

export type TechniqueCategory = 'immobilizzazione' | 'proiezione' | 'armi' | 'ukemi'

export type Feeling = 'energico' | 'buono' | 'stanco' | 'concentrato'

/** Profilo locale: sostituisce l'utente autenticato della versione full-stack. */
export interface Profile {
  name: string
  belt_level: string
  created_at: string
}

/** Cintura del catalogo (derivata dal seed validato, include la posizione). */
export interface Belt {
  id: string
  name: string
  color: string
  position?: number
  description?: string
  hex?: string
}

/** Alias esplicito usato dal catalogo generato. */
export type BeltCatalogEntry = Belt

export interface TechniqueSummary {
  id: string
  name: string
  kanji?: string
  category: string
  subtitle?: string
  description?: string
  belt_levels?: string[]
}

export interface Technique extends TechniqueSummary {
  steps?: string[]
  tip?: string
}

export interface GlossaryTerm {
  id: string
  term: string
  kanji?: string
  pronunciation?: string
  translation?: string
  category?: string
}

// ---------------------------------------------------------------------------
// Quiz: vista pubblica (usata dalle UI) vs contenuto completo (nel bundle)
// ---------------------------------------------------------------------------

export interface QuizListItem {
  id: string
  title: string
  level?: string
  description?: string
  question_count?: number
  /** Record percentuale migliore tra i tentativi locali, se presenti. */
  best_score?: number | null
  attempts?: number
}

export interface QuizOption {
  id: string
  text: string
}

export interface QuizQuestion {
  id: string
  prompt: string
  options?: QuizOption[]
}

export interface QuizDetail {
  id: string
  title: string
  level?: string
  description?: string
  questions?: QuizQuestion[]
}

/** Interni del catalogo: contengono la verità di correzione. Nel bundle sono
 *  ispezionabili (app statica): documentato in UI, non sono un segreto. */
export interface QuizOptionContent extends QuizOption {
  correct: boolean
}

export interface QuizQuestionContent {
  id: string
  prompt: string
  explanation: string
  options: QuizOptionContent[]
}

export interface QuizContent {
  id: string
  title: string
  level?: string
  description?: string
  questions: QuizQuestionContent[]
}

// ---------------------------------------------------------------------------
// Tentativi, diario, statistiche (tutti persistiti in localStorage)
// ---------------------------------------------------------------------------

export interface AttemptAnswerInput {
  question_id: string
  option_id: string
}

export interface AttemptAnswerResult {
  question_id: string
  selected_option_id?: string | null
  correct_option_id?: string | null
  is_correct: boolean
  explanation?: string
}

export interface AttemptResult {
  id: string
  quiz_id: string
  score: number
  correct: number
  total: number
  answers?: AttemptAnswerResult[]
  created_at: string
}

export interface JournalEntryInput {
  date: string
  duration_minutes: number
  feeling: Feeling
  technique_ids: string[]
  notes?: string | null
}

export interface JournalEntry extends JournalEntryInput {
  id: string
  created_at: string
  updated_at: string
}

export interface RecentQuizResult {
  id: string
  quiz_id: string
  score: number
  correct?: number
  total?: number
  created_at: string
}

export interface Stats {
  sessions: number
  total_minutes: number
  quizzes_taken: number
  recent_quizzes?: RecentQuizResult[]
}

// ---------------------------------------------------------------------------
// Documento locale versionato (chiave localStorage `aikido-app:data:v1`)
// ---------------------------------------------------------------------------

export const DATA_VERSION = 1
export const STORAGE_KEY = 'aikido-app:data:v1'
/** Backup del payload illeggibile, scritto una sola volta durante il recupero. */
export const CORRUPTED_BACKUP_KEY = 'aikido-app:data:v1:corrotto'

/** Limiti coerenti tra form, repository, export e import. */
export const LIMITS = {
  profileNameMin: 2,
  profileNameMax: 80,
  journalMaxEntries: 500,
  journalTechniquesMax: 20,
  journalNotesMax: 5000,
  durationMin: 1,
  durationMax: 1440,
  attemptsMax: 300,
  answersPerAttemptMax: 40,
} as const

export interface LocalData {
  version: number
  profile: Profile | null
  journal: JournalEntry[]
  attempts: AttemptResult[]
}

/** Busta di export/import: stesso documento + metadati di provenienza. */
export interface ExportEnvelope {
  kind: 'aikido-app-static/export'
  version: number
  exported_at: string
  profile: Profile | null
  journal: JournalEntry[]
  attempts: AttemptResult[]
}
