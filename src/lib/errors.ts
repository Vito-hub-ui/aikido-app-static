// Errori della variante statica: niente HTTP, niente "server". La normalizzazione
// robusta resta: i payload esterni (file JSON importati, errori imprevisti) non
// devono mai diventare testo grezzo o HTML nelle UI.

export interface FieldErrors {
  [field: string]: string[]
}

const MAX_MESSAGE_LENGTH = 240

export class AppError extends Error {
  readonly code: string
  readonly fields: FieldErrors

  constructor(message: string, code = 'UNEXPECTED', fields: FieldErrors = {}) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.fields = fields
  }

  fieldError(field: string): string | undefined {
    return this.fields[field]?.[0]
  }
}

export const CODE_MESSAGES: Record<string, string> = {
  VALIDATION_ERROR: 'Controlla i dati inseriti.',
  NOT_FOUND: 'Elemento non presente nel catalogo locale.',
  STORAGE_UNAVAILABLE:
    'Lo spazio di archiviazione del browser non è disponibile: le modifiche non verranno salvate.',
  STORAGE_FULL:
    'Lo spazio del browser è esaurito: esporta i dati e rimuovi le voci più vecchie.',
  LIMIT_EXCEEDED: 'Limite di dati locali superato.',
  CORRUPT_DATA: 'I dati locali sono illeggibili e sono stati sostituiti con un archivio vuoto.',
  INVALID_IMPORT: 'Il file selezionato non è un export valido di Aikido App.',
  UNEXPECTED: 'Si è verificato un problema imprevisto. Riprova.',
}

export function messageForCode(code: string): string {
  return CODE_MESSAGES[code] ?? CODE_MESSAGES.UNEXPECTED
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// Accetta solo stringhe leggibili; scarta HTML, "[object Object]", vuoti.
export function usableText(value: unknown): string {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (trimmed === '[object Object]') return ''
  if (trimmed.startsWith('<')) return ''
  return trimmed.length > MAX_MESSAGE_LENGTH ? `${trimmed.slice(0, MAX_MESSAGE_LENGTH - 1)}…` : trimmed
}

function collectStrings(value: unknown, out: string[], depth = 0): void {
  if (depth > 3) return
  if (typeof value === 'string') {
    const text = usableText(value)
    if (!text || out.includes(text)) return
    if (/^[A-Z][A-Z_]{2,}$/.test(text)) return
    out.push(text)
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out, depth + 1)
    return
  }
  if (isRecord(value)) {
    for (const inner of Object.values(value)) collectStrings(inner, out, depth + 1)
  }
}

export function stringsFrom(value: unknown): string[] {
  const out: string[] = []
  collectStrings(value, out)
  return out.slice(0, 4)
}

export function pushField(fields: FieldErrors, field: string, message: string): void {
  if (!field || !message) return
  if (!fields[field]) fields[field] = []
  if (!fields[field].includes(message)) fields[field].push(message)
}

// ["body", "email"] -> "email"; ["journal", 3, "date"] -> "date"
function locToField(loc: unknown): string {
  let base: unknown = loc
  if (typeof base === 'string' && base.includes('.')) base = base.split('.')
  const parts = Array.isArray(base) ? base : [base]
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const part = parts[i]
    if (typeof part !== 'string') continue
    const clean = part.trim()
    if (!clean) continue
    if (/^\d+$/.test(clean)) continue
    if (['body', 'query', 'path', 'form'].includes(clean.toLowerCase())) continue
    return clean
  }
  return ''
}

// Interpreta una lista di problemi come array di {loc|field|path, message|msg}
// (stile FastAPI, riusato per gli esiti della validazione d'import) oppure come
// record { campo: "msg" | ["msg", ...] }.
export function readFields(source: unknown): FieldErrors {
  const fields: FieldErrors = {}
  if (Array.isArray(source)) {
    for (const item of source) {
      if (isRecord(item)) {
        const field = locToField(item.loc ?? item.field ?? item.path ?? item.name)
        const message = usableText(item.message) || usableText(item.msg)
        if (message) pushField(fields, field || 'general', message)
      } else {
        const message = usableText(item)
        if (message) pushField(fields, 'general', message)
      }
    }
    return fields
  }
  if (isRecord(source)) {
    for (const [key, value] of Object.entries(source)) {
      const field = locToField(key)
      if (!field) continue
      if (typeof value === 'string' || typeof value === 'number') {
        const message = usableText(String(value))
        if (message) pushField(fields, field, message)
      } else if (Array.isArray(value)) {
        for (const message of stringsFrom(value)) pushField(fields, field, message)
      } else if (isRecord(value)) {
        const message =
          usableText(value.message) || usableText(value.msg) || stringsFrom(value)[0] || ''
        if (message) pushField(fields, field, message)
      }
    }
  }
  return fields
}

/**
 * Normalizza un payload sconosciuto (per esempio il contenuto di un file
 * importato che avrebbe dovuto essere un export) in un AppError con messaggi
 * italiani sicuri. Non contiene più alcuna nozione di codice HTTP.
 */
export function normalizeErrorPayload(payload: unknown, fallbackCode = 'UNEXPECTED'): AppError {
  let message = ''
  let code = ''
  let fields: FieldErrors = {}

  const record = isRecord(payload) ? payload : undefined
  const errorNode = record?.error ?? record?.issues

  if (typeof errorNode === 'string') {
    message = usableText(errorNode)
  } else if (Array.isArray(errorNode)) {
    fields = readFields(errorNode)
    const namedFields = Object.keys(fields).filter((key) => key !== 'general')
    if (namedFields.length === 0) {
      message = stringsFrom(errorNode).join(' · ')
      fields = {}
    }
  } else if (isRecord(errorNode)) {
    message = usableText(errorNode.message)
    code = usableText(errorNode.code).toUpperCase()
    fields = readFields(errorNode.fields)
  }

  if (record && !message && Object.keys(fields).length === 0) {
    if (typeof record.detail === 'string') message = usableText(record.detail)
    else if (Array.isArray(record.detail)) fields = readFields(record.detail)
    else if (typeof record.message === 'string') message = usableText(record.message)
  }

  if (Array.isArray(payload) && Object.keys(fields).length === 0 && !message) {
    fields = readFields(payload)
    const namedFields = Object.keys(fields).filter((key) => key !== 'general')
    if (namedFields.length === 0) {
      message = stringsFrom(payload).join(' · ')
      fields = {}
    }
  }

  if (!code) {
    code = message ? 'VALIDATION_ERROR' : fallbackCode
  }
  if (!message) {
    message = Object.keys(fields).length > 0 ? CODE_MESSAGES.VALIDATION_ERROR : messageForCode(code)
  }

  return new AppError(message, code, fields)
}

/** Costruisce un errore di validazione da problemi strutturati (import/form). */
export function issuesToError(issues: unknown, fallbackMessage: string, code = 'VALIDATION_ERROR'): AppError {
  const fields = readFields(issues)
  const general = fields.general ?? []
  delete fields.general
  const hasNamed = Object.keys(fields).length > 0
  const message = hasNamed
    ? CODE_MESSAGES.VALIDATION_ERROR
    : general[0] ?? fallbackMessage
  return new AppError(message, code, fields)
}

/** Estrae un messaggio sicuro da qualsiasi errore (non solo AppError). */
export function describeError(error: unknown): string {
  if (error instanceof AppError) return error.message
  if (error instanceof TypeError) {
    // Es. storage negato o JSON malformato intercettato a valle: testo grezzo
    // di runtime mai visibile, sempre un messaggio amichevole.
    return CODE_MESSAGES.UNEXPECTED
  }
  if (error instanceof Error) {
    return usableText(error.message) || CODE_MESSAGES.UNEXPECTED
  }
  const texts = stringsFrom(error)
  return texts[0] ?? CODE_MESSAGES.UNEXPECTED
}

/** Converte FieldErrors (più messaggi) in mappa campo -> primo messaggio. */
export function firstFieldMessages(fields: FieldErrors): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [field, messages] of Object.entries(fields)) {
    const message = messages[0]
    if (message) out[field] = message
  }
  return out
}
