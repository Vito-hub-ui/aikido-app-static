// Repository locale asincrono: unico punto d'accesso a profilo, diario, tentativi
// e statistiche. Gli handler TanStack Query chiamano solo questi metodi; nessuna
// fetch applicativa esiste più nel progetto.
//
// Fonte di verità: un unico documento in localStorage (chiave aikido-app:data:v1).
// Ogni scrittura passa da qui, valida, e notifica i listener: la UI si aggiorna
// sempre dalle stesse dati (profilo, diario, stats, quiz restano coerenti fra loro).

import { QUIZZES } from '../model/catalog.data'
import {
  beltById,
  getQuizContent,
  getQuizPublic,
  listBelts,
  listTechniques,
  scoreQuiz,
  searchGlossary,
  techniqueIds,
} from '../model/catalog'
import { getTechnique as catalogGetTechnique } from '../model/catalog'
import {
  DATA_VERSION,
  LIMITS,
  type AttemptResult,
  type Belt,
  type GlossaryTerm,
  type JournalEntry,
  type JournalEntryInput,
  type LocalData,
  type Profile,
  type QuizDetail,
  type QuizListItem,
  type Technique,
  type TechniqueSummary,
  type RecentQuizResult,
  type Stats,
} from '../model/types'
import { AppError } from '../lib/errors'
import { emptyDocument, validateJournalEntry, validateLocalData, validateProfile } from './document'
import { issuesToFieldErrors, loadDocument, saveDocument } from './storage'
import type { Feeling } from '../model/types'

type Listener = () => void

let doc: LocalData | null = null
let storageAvailable = true
let recoveredCorrupted = false
const listeners = new Set<Listener>()

function ensureLoaded(): LocalData {
  if (doc === null) {
    const outcome = loadDocument()
    doc = outcome.doc
    storageAvailable = outcome.available
    recoveredCorrupted = outcome.recovered
  }
  return doc
}

function commit(next: LocalData): void {
  // Snapshot difensivo: in memoria teniamo una copia congelata, così un errore
  // di scrittura non lascia lo stato a metà fra UI e storage.
  const clone: LocalData = JSON.parse(JSON.stringify(next))
  try {
    saveDocument(clone)
    doc = clone
    storageAvailable = true
  } catch (error) {
    if (error instanceof AppError && (error.code === 'STORAGE_UNAVAILABLE' || error.code === 'STORAGE_FULL')) {
      storageAvailable = error.code !== 'STORAGE_FULL'
    }
    throw error
  } finally {
    notify()
  }
}

function notify(): void {
  for (const listener of listeners) {
    try {
      listener()
    } catch {
      // Un listener rotto non deve bloccare gli altri.
    }
  }
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Stato di salute dello storage, per l'area dati del profilo. */
export function getStorageHealth(): { available: boolean; recoveredCorrupted: boolean; volatile: boolean } {
  ensureLoaded()
  return {
    available: storageAvailable,
    recoveredCorrupted,
    volatile: !storageAvailable,
  }
}

/** Svuota la cache interna (usato nei test e dopo reset/import esterni). */
export function reloadDocument(): LocalData {
  doc = null
  return ensureLoaded()
}

function newId(prefix: string): string {
  const crypto = globalThis.crypto
  if (crypto && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function nowISO(): string {
  return new Date().toISOString()
}

// ---------------------------------------------------------------------------
// Catalogo incorporato: letture asincrone di interfaccia (nessun I/O reale) per
// mantenere lo stesso contratto TanStack Query della versione full-stack.
// ---------------------------------------------------------------------------

export async function getBelts(): Promise<Belt[]> {
  return listBelts()
}

export async function getTechniques(
  filter: { category?: string; beltLevel?: string } = {},
): Promise<TechniqueSummary[]> {
  return listTechniques(filter)
}

export async function getTechnique(id: string): Promise<Technique> {
  const technique = catalogGetTechnique(id)
  if (!technique) throw new AppError('Tecnica non presente nel catalogo locale.', 'NOT_FOUND')
  return technique
}

export async function getGlossary(search = ''): Promise<GlossaryTerm[]> {
  return searchGlossary(search)
}

export async function getQuiz(id: string): Promise<QuizDetail> {
  const quiz = getQuizPublic(id)
  if (!quiz) throw new AppError('Quiz non presente nel catalogo locale.', 'NOT_FOUND')
  return quiz
}

// ---------------------------------------------------------------------------
// Profilo
// ---------------------------------------------------------------------------

export interface ProfileInput {
  name: string
  belt_level: string
}

export function validateProfileInput(input: ProfileInput): Profile {
  const name = (input.name ?? '').trim()
  if (name.length < LIMITS.profileNameMin || name.length > LIMITS.profileNameMax) {
    throw new AppError('Inserisci un nome tra 2 e 80 caratteri.', 'VALIDATION_ERROR', {
      name: ['Inserisci un nome tra 2 e 80 caratteri.'],
    })
  }
  if (!beltById(input.belt_level)) {
    throw new AppError('Seleziona il tuo grado.', 'VALIDATION_ERROR', {
      belt: ['Seleziona il tuo grado.'],
    })
  }
  const candidate = { name, belt_level: input.belt_level, created_at: ensureLoaded().profile?.created_at ?? nowISO() }
  const valid = validateProfile(candidate)
  if (!valid) throw new AppError('Profilo non valido.', 'VALIDATION_ERROR')
  return valid
}

/** Crea o aggiorna il profilo locale: è la sola via d'ingresso "autenticativa". */
export async function saveProfile(input: ProfileInput): Promise<Profile> {
  const profile = validateProfileInput(input)
  const current = ensureLoaded()
  commit({ ...current, profile })
  return profile
}

export async function getProfile(): Promise<Profile | null> {
  return ensureLoaded().profile
}

// ---------------------------------------------------------------------------
// Diario (CRUD completo)
// ---------------------------------------------------------------------------

function validateJournalInput(input: JournalEntryInput): Omit<JournalEntry, 'id' | 'created_at' | 'updated_at'> {
  const errors: Record<string, string[]> = {}
  const date = typeof input.date === 'string' ? input.date : ''
  if (!date) errors.date = ['Indica la data della sessione.']
  else if (date > todayISO()) errors.date = ['La data non può essere nel futuro.']

  const duration = Number(input.duration_minutes)
  if (!Number.isInteger(duration) || duration < LIMITS.durationMin || duration > LIMITS.durationMax) {
    errors.duration_minutes = [`La durata deve essere un numero tra ${LIMITS.durationMin} e ${LIMITS.durationMax} minuti.`]
  }
  const feelingOk = (['energico', 'buono', 'stanco', 'concentrato'] as Feeling[]).includes(input.feeling)
  if (!feelingOk) errors.feeling = ['Seleziona come ti sei sentito sul tatami.']

  const ids = Array.isArray(input.technique_ids) ? input.technique_ids : []
  const known = techniqueIds()
  if (ids.length > LIMITS.journalTechniquesMax) {
    errors.technique_ids = [`Puoi indicare al massimo ${LIMITS.journalTechniquesMax} tecniche.`]
  } else if (ids.some((id) => !known.has(id))) {
    errors.technique_ids = ['Una tecnica selezionata non esiste nel catalogo.']
  } else if (new Set(ids).size !== ids.length) {
    errors.technique_ids = ['Tecniche duplicate.']
  }
  const notes = input.notes === undefined || input.notes === null ? null : String(input.notes)
  if (notes && notes.length > LIMITS.journalNotesMax) {
    errors.notes = [`Le note possono contenere al massimo ${LIMITS.journalNotesMax} caratteri.`]
  }
  if (Object.keys(errors).length > 0) {
    throw new AppError('Controlla i campi evidenziati.', 'VALIDATION_ERROR', errors)
  }
  return {
    date,
    duration_minutes: duration,
    feeling: input.feeling as Feeling,
    technique_ids: [...ids],
    notes: notes ? notes.trim() || null : null,
  }
}

function todayISO(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export async function listJournal(): Promise<JournalEntry[]> {
  const entries = [...ensureLoaded().journal]
  entries.sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at))
  return JSON.parse(JSON.stringify(entries))
}

export async function createJournalEntry(input: JournalEntryInput): Promise<JournalEntry> {
  const current = ensureLoaded()
  if (current.journal.length >= LIMITS.journalMaxEntries) {
    throw new AppError(
      `Hai raggiunto il limite di ${LIMITS.journalMaxEntries} voci: esporta e rimuovi le più vecchie.`,
      'LIMIT_EXCEEDED',
    )
  }
  const clean = validateJournalInput(input)
  const stamp = nowISO()
  const entry: JournalEntry = { id: newId('j'), ...clean, created_at: stamp, updated_at: stamp }
  // Validazione finale con lo stesso validatore dell'import: un singolo percorso.
  const validated = validateJournalEntry(entry, 'journal')
  if (!validated) throw new AppError('Voce non valida.', 'VALIDATION_ERROR')
  commit({ ...current, journal: [...current.journal, validated] })
  return validated
}

export async function updateJournalEntry(id: string, input: JournalEntryInput): Promise<JournalEntry> {
  const current = ensureLoaded()
  const index = current.journal.findIndex((entry) => entry.id === id)
  if (index < 0) {
    throw new AppError('Sessione non trovata nel diario.', 'NOT_FOUND')
  }
  const clean = validateJournalInput(input)
  const updated: JournalEntry = {
    ...current.journal[index],
    ...clean,
    id,
    updated_at: nowISO(),
  }
  const validated = validateJournalEntry(updated, 'journal')
  if (!validated) throw new AppError('Voce non valida.', 'VALIDATION_ERROR')
  const journal = [...current.journal]
  journal[index] = validated
  commit({ ...current, journal })
  return validated
}

export async function deleteJournalEntry(id: string): Promise<void> {
  const current = ensureLoaded()
  if (!current.journal.some((entry) => entry.id === id)) {
    throw new AppError('Sessione non trovata nel diario.', 'NOT_FOUND')
  }
  commit({ ...current, journal: current.journal.filter((entry) => entry.id !== id) })
}

// ---------------------------------------------------------------------------
// Quiz e tentativi
// ---------------------------------------------------------------------------

export async function listQuizzes(): Promise<QuizListItem[]> {
  const current = ensureLoaded()
  return QUIZ_LIST.map((quiz) => {
    const mine = current.attempts.filter((attempt) => attempt.quiz_id === quiz.id)
    const best = mine.reduce((max, attempt) => Math.max(max, attempt.score), 0)
    return { ...quiz, attempts: mine.length, best_score: mine.length > 0 ? best : null }
  })
}

// Elenco statico derivato dal catalogo, calcolato una volta.
const QUIZ_LIST: Array<Omit<QuizListItem, 'attempts' | 'best_score'>> = QUIZZES.map((quiz) => ({
  id: quiz.id,
  title: quiz.title,
  level: quiz.level,
  description: quiz.description,
  question_count: quiz.questions.length,
}))

export async function submitAttempt(
  quizId: string,
  answers: Array<{ question_id: string; option_id: string }>,
): Promise<AttemptResult> {
  const current = ensureLoaded()
  if (!getQuizContent(quizId)) {
    throw new AppError('Quiz non presente nel catalogo locale.', 'NOT_FOUND')
  }
  if (answers.length > LIMITS.answersPerAttemptMax) {
    throw new AppError('Troppi invii per questo quiz.', 'LIMIT_EXCEEDED')
  }
  const graded = scoreQuiz(quizId, answers)
  if (!graded) throw new AppError('Quiz non presente nel catalogo locale.', 'NOT_FOUND')
  const attempt: AttemptResult = {
    id: newId('a'),
    quiz_id: quizId,
    score: graded.score,
    correct: graded.correct,
    total: graded.total,
    answers: graded.answers,
    created_at: nowISO(),
  }
  const attempts = [...current.attempts, attempt]
  // Soglia di guardia: i tentativi più vecchi cadono per primi, ma non si
  // scrive mai oltre il limite (il troncamento protegge lo storage).
  if (attempts.length > LIMITS.attemptsMax) attempts.splice(0, attempts.length - LIMITS.attemptsMax)
  commit({ ...current, attempts })
  return attempt
}

export async function listAttempts(): Promise<AttemptResult[]> {
  const attempts = [...ensureLoaded().attempts]
  attempts.sort((a, b) => b.created_at.localeCompare(a.created_at))
  return JSON.parse(JSON.stringify(attempts))
}

// ---------------------------------------------------------------------------
// Statistiche: calcolate a freddo sul documento, dopo ogni operazione
// ---------------------------------------------------------------------------

export async function getStats(): Promise<Stats> {
  const current = ensureLoaded()
  const sessions = current.journal.length
  const total_minutes = current.journal.reduce((sum, entry) => sum + entry.duration_minutes, 0)
  const ordered = [...current.attempts].sort((a, b) => b.created_at.localeCompare(a.created_at))
  const recent_quizzes: RecentQuizResult[] = ordered.slice(0, 5).map((attempt) => ({
    id: attempt.id,
    quiz_id: attempt.quiz_id,
    score: attempt.score,
    correct: attempt.correct,
    total: attempt.total,
    created_at: attempt.created_at,
  }))
  return { sessions, total_minutes, quizzes_taken: current.attempts.length, recent_quizzes }
}

// ---------------------------------------------------------------------------
// Reset e lettura/scrittura grezza del documento (export/import, tests)
// ---------------------------------------------------------------------------

export async function resetAll(): Promise<void> {
  commit(emptyDocument())
}

export function peekDocument(): LocalData {
  return JSON.parse(JSON.stringify(ensureLoaded()))
}

export async function replaceDocument(next: LocalData): Promise<void> {
  const result = validateLocalDataForWrite(next)
  if (!result.ok) {
    throw new AppError(
      'Il documento da installare non è valido.',
      'VALIDATION_ERROR',
      issuesToFieldErrors(result.issues),
    )
  }
  commit({ ...result.data, version: DATA_VERSION })
}

// Import locale: riusa lo stesso validatore strict del documento.
function validateLocalDataForWrite(value: LocalData) {
  return validateLocalData(value)
}
