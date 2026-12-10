// Validazione runtime del documento locale versionato. Usata sia dal caricamento
// dello storage (dove un fallimento significa "dati corrotti" → recupero sicuro)
// sia dall'import di file JSON (dove un fallimento produce errori italiani da
// mostrare prima di qualsiasi scrittura).

import { beltIds, quizIds, techniqueIds } from '../model/catalog'
import {
  DATA_VERSION,
  LIMITS,
  type AttemptResult,
  type Feeling,
  type JournalEntry,
  type LocalData,
  type Profile,
} from '../model/types'

export interface Issue {
  path: string
  field: string
  message: string
}

export type ValidationResult<T> = { ok: true; data: T } | { ok: false; issues: Issue[] }

export function emptyDocument(): LocalData {
  return { version: DATA_VERSION, profile: null, journal: [], attempts: [] }
}

function issue(issues: Issue[], path: string, message: string): void {
  const parts = path.split('.')
  const field = /^\d+$/.test(parts[parts.length - 1]) ? parts.slice(0, -1).pop() ?? parts[0] : parts[parts.length - 1]
  issues.push({ path, field, message })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const ISO_STAMP_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?$/

function isCalendarDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  if (m < 1 || m > 12 || d < 1 || d > 31) return false
  const date = new Date(value + 'T12:00:00Z')
  return !Number.isNaN(date.getTime()) && date.getUTCFullYear() === y && date.getUTCMonth() + 1 === m && date.getUTCDate() === d
}

function isSafeId(value: unknown, max = 64): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= max && /^[\w:-]+$/.test(value)
}

// Text field di sola lettura: niente sanificazione HTML, perché React renderizza
// tutto come testo (dangerouslySetInnerHTML è vietato nel progetto). Si limita
// la dimensione per proteggere lo storage.
function checkText(value: unknown, min: number, max: number): boolean {
  return typeof value === 'string' && value.trim().length >= min && value.length <= max
}

function checkKeys(source: Record<string, unknown>, allowed: string[], path: string, issues: Issue[]): void {
  for (const key of Object.keys(source)) {
    if (!allowed.includes(key)) issue(issues, `${path}.${key}`, `Campo non previsto «${key}».`)
  }
}

export function validateProfile(value: unknown, path = 'profile'): Profile | null {
  if (!isRecord(value)) return null
  const issues: Issue[] = []
  checkKeys(value, ['name', 'belt_level', 'created_at'], path, issues)
  if (issues.length > 0) return null
  if (!checkText(value.name, LIMITS.profileNameMin, LIMITS.profileNameMax)) return null
  if (!isSafeId(value.belt_level) || !beltIds().has(value.belt_level)) return null
  if (typeof value.created_at !== 'string' || !ISO_STAMP_RE.test(value.created_at)) return null
  return {
    name: (value.name as string).trim(),
    belt_level: value.belt_level as string,
    created_at: value.created_at as string,
  }
}

const FEELINGS: Feeling[] = ['energico', 'buono', 'stanco', 'concentrato']

export function validateJournalEntry(value: unknown, _path: string): JournalEntry | null {
  if (!isRecord(value)) return null
  if (!isSafeId(value.id)) return null
  if (typeof value.date !== 'string' || !isCalendarDate(value.date)) return null
  if (
    typeof value.duration_minutes !== 'number' ||
    !Number.isInteger(value.duration_minutes) ||
    value.duration_minutes < LIMITS.durationMin ||
    value.duration_minutes > LIMITS.durationMax
  ) return null
  if (!FEELINGS.includes(value.feeling as Feeling)) return null
  if (!Array.isArray(value.technique_ids) || value.technique_ids.length > LIMITS.journalTechniquesMax) return null
  const known = techniqueIds()
  const seen = new Set<string>()
  for (const id of value.technique_ids) {
    if (!isSafeId(id) || !known.has(id)) return null
    if (seen.has(id)) return null
    seen.add(id)
  }
  if (value.notes !== null && value.notes !== undefined) {
    if (typeof value.notes !== 'string' || value.notes.length > LIMITS.journalNotesMax) return null
  }
  for (const stamp of ['created_at', 'updated_at']) {
    if (typeof value[stamp] !== 'string' || !ISO_STAMP_RE.test(value[stamp])) return null
  }
  return {
    id: value.id as string,
    date: value.date as string,
    duration_minutes: value.duration_minutes as number,
    feeling: value.feeling as Feeling,
    technique_ids: [...value.technique_ids] as string[],
    notes: (value.notes as string | null | undefined) ?? null,
    created_at: value.created_at as string,
    updated_at: value.updated_at as string,
  }
}

export function validateAttempt(value: unknown, _path: string): AttemptResult | null {
  if (!isRecord(value)) return null
  if (!isSafeId(value.id)) return null
  if (!isSafeId(value.quiz_id) || !quizIds().has(value.quiz_id)) return null
  if (
    typeof value.total !== 'number' || !Number.isInteger(value.total) || value.total < 1 || value.total > LIMITS.answersPerAttemptMax
  ) return null
  if (
    typeof value.correct !== 'number' || !Number.isInteger(value.correct) ||
    value.correct < 0 || value.correct > value.total
  ) return null
  if (typeof value.score !== 'number' || !Number.isFinite(value.score) || value.score < 0 || value.score > 100) return null
  if (typeof value.created_at !== 'string' || !ISO_STAMP_RE.test(value.created_at)) return null
  const answers = Array.isArray(value.answers) ? value.answers : []
  if (answers.length > value.total) return null
  const graded: Array<AttemptResult['answers'] extends infer _T ? NonNullable<AttemptResult['answers']>[number] : never> = []
  for (const answer of answers) {
    if (!isRecord(answer) || !isSafeId(answer.question_id)) return null
    if (answer.selected_option_id !== null && answer.selected_option_id !== undefined && !isSafeId(answer.selected_option_id)) return null
    if (answer.correct_option_id !== null && answer.correct_option_id !== undefined && !isSafeId(answer.correct_option_id)) return null
    if (typeof answer.is_correct !== 'boolean') return null
    if (typeof answer.explanation === 'string' && answer.explanation.length > 1000) return null
    graded.push({
      question_id: answer.question_id as string,
      selected_option_id: (answer.selected_option_id as string | null | undefined) ?? null,
      correct_option_id: (answer.correct_option_id as string | null | undefined) ?? null,
      is_correct: answer.is_correct as boolean,
      explanation: typeof answer.explanation === 'string' ? answer.explanation : undefined,
    })
  }
  return {
    id: value.id as string,
    quiz_id: value.quiz_id as string,
    score: Math.round(value.score as number),
    correct: value.correct as number,
    total: value.total as number,
    answers: graded,
    created_at: value.created_at as string,
  }
}

/** Validazione completa del documento: rigida su chiavi, tipi e limiti. */
export function validateLocalData(value: unknown): ValidationResult<LocalData> {
  const issues: Issue[] = []
  if (!isRecord(value)) {
    issue(issues, 'root', 'Il documento dei dati deve essere un oggetto JSON.')
    return { ok: false, issues }
  }
  checkKeys(value, ['version', 'profile', 'journal', 'attempts'], 'root', issues)
  if (typeof value.version !== 'number' || !Number.isInteger(value.version) || value.version < 1) {
    issue(issues, 'version', 'Versione dati mancante o non valida.')
  } else if (value.version > DATA_VERSION) {
    issue(issues, 'version', `Versione ${value.version} più recente di quella supportata (${DATA_VERSION}).`)
  }
  if (issues.length > 0) return { ok: false, issues }

  if (value.profile !== null) {
    if (!isRecord(value.profile)) {
      issue(issues, 'profile', 'Il profilo deve essere un oggetto o null.')
    } else {
      const keys = Object.keys(value.profile)
      for (const key of keys) {
        if (!['name', 'belt_level', 'created_at'].includes(key)) {
          issue(issues, `profile.${key}`, `Campo non previsto «${key}».`)
        }
      }
      if (!checkText(value.profile.name, LIMITS.profileNameMin, LIMITS.profileNameMax)) {
        issue(issues, 'profile.name', 'Il nome deve avere tra 2 e 80 caratteri.')
      }
      if (!isSafeId(value.profile.belt_level) || !beltIds().has(value.profile.belt_level)) {
        issue(issues, 'profile.belt_level', 'Grado non presente nel catalogo.')
      }
      if (typeof value.profile.created_at !== 'string' || !ISO_STAMP_RE.test(value.profile.created_at)) {
        issue(issues, 'profile.created_at', 'Data di creazione non valida.')
      }
    }
  }

  if (!Array.isArray(value.journal)) {
    issue(issues, 'journal', 'Il diario deve essere un elenco.')
  } else {
    if (value.journal.length > LIMITS.journalMaxEntries) {
      issue(issues, 'journal', `Massimo ${LIMITS.journalMaxEntries} voci di diario.`)
    }
    const seen = new Set<string>()
    value.journal.forEach((entry, index) => {
      const valid = validateJournalEntry(entry, `journal.${index}`)
      if (!valid) {
        issue(issues, `journal.${index}`, `Voce di diario non valida (posizione ${index + 1}).`)
      } else if (seen.has(valid.id)) {
        issue(issues, `journal.${index}.id`, `ID duplicato (posizione ${index + 1}).`)
      } else {
        seen.add(valid.id)
      }
    })
  }

  if (!Array.isArray(value.attempts)) {
    issue(issues, 'attempts', 'I tentativi devono essere un elenco.')
  } else {
    if (value.attempts.length > LIMITS.attemptsMax) {
      issue(issues, 'attempts', `Massimo ${LIMITS.attemptsMax} tentativi quiz.`)
    }
    const seen = new Set<string>()
    value.attempts.forEach((attempt, index) => {
      const valid = validateAttempt(attempt, `attempts.${index}`)
      if (!valid) {
        issue(issues, `attempts.${index}`, `Tentativo non valido (posizione ${index + 1}).`)
      } else if (seen.has(valid.id)) {
        issue(issues, `attempts.${index}.id`, `ID duplicato (posizione ${index + 1}).`)
      } else {
        seen.add(valid.id)
      }
    })
  }

  if (issues.length > 0) return { ok: false, issues }

  const journal = (value.journal as unknown[]).map((entry, i) =>
    validateJournalEntry(entry, `journal.${i}`) as JournalEntry,
  )
  const attempts = (value.attempts as unknown[]).map((attempt, i) =>
    validateAttempt(attempt, `attempts.${i}`) as AttemptResult,
  )
  const profile = value.profile === null ? null : validateProfile(value.profile)
  if (value.profile !== null && profile === null) {
    issue(issues, 'profile', 'Profilo non valido.')
    return { ok: false, issues }
  }
  return { ok: true, data: { version: DATA_VERSION, profile, journal, attempts } }
}

/** Migrazione da versioni future/passate del documento. Oggi esiste solo v1:
 *  qualsiasi scarto viene gestito come dato non leggibile (backup + default). */
export function migrateDocument(raw: unknown): LocalData | null {
  if (!isRecord(raw)) return null
  const version = typeof raw.version === 'number' ? raw.version : DATA_VERSION
  if (version === DATA_VERSION) {
    const result = validateLocalData(raw)
    return result.ok ? result.data : null
  }
  if (version < DATA_VERSION) {
    const result = validateLocalData({ ...raw, version: DATA_VERSION })
    return result.ok ? result.data : null
  }
  return null
}
