// Accesso difensivo a localStorage: disponibilità non garantita (private mode, cookie
// blocklati, quota). Ogni fallimento produce uno stato noto alla UI, mai un
// crash. Un payload illeggibile viene messo in backup, non cancellato in
// silenzio: i dati dell'utente restano recuperabili a mano.

import { AppError, type FieldErrors } from '../lib/errors'
import { emptyDocument, migrateDocument } from './document'
import {
  CORRUPTED_BACKUP_KEY,
  STORAGE_KEY,
  type LocalData,
} from '../model/types'

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function getRawStorage(): StorageLike | null {
  try {
    const store = window.localStorage
    if (!store) return null
    // Prova di scrittura: Safari in private mode può lanciare alla prima scrittura.
    const probe = '__aikido_probe__'
    store.setItem(probe, '1')
    store.removeItem(probe)
    return store
  } catch {
    return null
  }
}

export function isStorageAvailable(): boolean {
  return getRawStorage() !== null
}

export interface LoadOutcome {
  doc: LocalData
  available: boolean
  /** true se il contenuto è risultato corrotto/incompatibile ed è stato sostituito. */
  recovered: boolean
}

let corruptedHandled = false

/** Carica il documento. Mai throw: storage assente → default volatili; JSON
 *  invalido o schema sconosciuto → backup sotto CORRUPTED_BACKUP_KEY + default. */
export function loadDocument(): LoadOutcome {
  const store = getRawStorage()
  if (!store) {
    return { doc: emptyDocument(), available: false, recovered: false }
  }
  let rawText: string | null
  try {
    rawText = store.getItem(STORAGE_KEY)
  } catch {
    return { doc: emptyDocument(), available: false, recovered: false }
  }
  if (rawText === null || rawText === '') {
    return { doc: emptyDocument(), available: true, recovered: false }
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    quarantine(store, rawText)
    return { doc: emptyDocument(), available: true, recovered: true }
  }
  const migrated = migrateDocument(parsed)
  if (migrated === null) {
    quarantine(store, rawText)
    return { doc: emptyDocument(), available: true, recovered: true }
  }
  return { doc: migrated, available: true, recovered: false }
}

// Scrive il payload illeggibile nell'apposita chiave di backup una sola volta
// per sessione, per non sovrascrivere un'eventuale corruzione precedente.
function quarantine(store: StorageLike, rawText: string): void {
  if (corruptedHandled) return
  try {
    if (store.getItem(CORRUPTED_BACKUP_KEY) === null) {
      store.setItem(CORRUPTED_BACKUP_KEY, rawText)
    }
    store.removeItem(STORAGE_KEY)
  } catch {
    // Nessun spazio per il backup: si prosegue comunque con il default sicuro.
  }
  corruptedHandled = true
}

/** Reset del flag di quarantena (esposto per i test). */
export function __resetQuarantineFlag(): void {
  corruptedHandled = false
}

function isQuotaError(error: unknown): boolean {
  if (!(error instanceof DOMException)) return false
  return error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED' || error.code === 22
}

export function saveDocument(doc: LocalData): void {
  const store = getRawStorage()
  if (!store) {
    throw new AppError(
      'Lo spazio di archiviazione del browser non è disponibile: le modifiche non verranno salvate.',
      'STORAGE_UNAVAILABLE',
    )
  }
  let serialized: string
  try {
    serialized = JSON.stringify(doc)
  } catch {
    throw new AppError('Si è verificato un problema imprevisto. Riprova.', 'UNEXPECTED')
  }
  try {
    store.setItem(STORAGE_KEY, serialized)
  } catch (error) {
    if (isQuotaError(error)) {
      throw new AppError(
        'Lo spazio del browser è esaurito: esporta i dati e rimuovi le voci più vecchie.',
        'STORAGE_FULL',
      )
    }
    throw new AppError(
      'Impossibile salvare nel browser. Verifica le impostazioni dei siti per questo indirizzo.',
      'STORAGE_UNAVAILABLE',
    )
  }
}

export function removeDocument(): void {
  const store = getRawStorage()
  if (!store) return
  try {
    store.removeItem(STORAGE_KEY)
  } catch {
    // Storage non scrivibile: i dati restano solo in memoria fino al reload.
  }
}

export interface FieldIssue {
  field: string
  message: string
}

export function issuesToFieldErrors(issues: FieldIssue[]): FieldErrors {
  const fields: FieldErrors = {}
  for (const { field, message } of issues) {
    if (!fields[field]) fields[field] = []
    if (!fields[field].includes(message)) fields[field].push(message)
  }
  return fields
}
