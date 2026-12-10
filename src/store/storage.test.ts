// Il documento locale è l'unico database: qui si testano i casi limite reali —
// JSON corrotto, schema sconosciuto, storage assente o pieno — senza mai
// perdere silenziosamente i dati dell'utente.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CORRUPTED_BACKUP_KEY, DATA_VERSION, STORAGE_KEY } from '../model/types'
import { emptyDocument } from './document'
import {
  __resetQuarantineFlag,
  isStorageAvailable,
  loadDocument,
  removeDocument,
  saveDocument,
} from './storage'
import { AppError } from '../lib/errors'

beforeEach(() => {
  window.localStorage.clear()
  __resetQuarantineFlag()
  vi.restoreAllMocks()
})

describe('loadDocument', () => {
  it('senza nulla salvato restituisce il documento vuoto di default', () => {
    const outcome = loadDocument()
    expect(outcome).toEqual({ doc: emptyDocument(), available: true, recovered: false })
  })

  it('round-trip: scrive e rilegge lo stesso documento', () => {
    const doc = { ...emptyDocument(), profile: { name: 'Kaoru', belt_level: '4kyu', created_at: '2026-01-01T10:00:00.000Z' } }
    saveDocument(doc)
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy()
    const outcome = loadDocument()
    expect(outcome.recovered).toBe(false)
    expect(outcome.doc.profile?.name).toBe('Kaoru')
  })

  it('JSON corrotto: backup in :corrotto, chiave principale ripulita, default sicuri', () => {
    window.localStorage.setItem(STORAGE_KEY, '{"version":1, "journal": [ SENZA SENSO')
    const outcome = loadDocument()
    expect(outcome.doc).toEqual(emptyDocument())
    expect(outcome.recovered).toBe(true)
    expect(window.localStorage.getItem(CORRUPTED_BACKUP_KEY)).toContain('SENZA SENSO')
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('schema incompatibile (versione futura) viene messo in quarantena allo stesso modo', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99, profile: null, journal: [], attempts: [] }))
    const outcome = loadDocument()
    expect(outcome.recovered).toBe(true)
    expect(outcome.doc).toEqual(emptyDocument())
    expect(window.localStorage.getItem(CORRUPTED_BACKUP_KEY)).toContain('"version":99')
  })

  it('non sovrascrive un backup di corruzione precedente', () => {
    window.localStorage.setItem(CORRUPTED_BACKUP_KEY, 'backup-precedente')
    window.localStorage.setItem(STORAGE_KEY, 'rotto{')
    loadDocument()
    expect(window.localStorage.getItem(CORRUPTED_BACKUP_KEY)).toBe('backup-precedente')
  })

  it('documento valido mantiene la versione corrente', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: DATA_VERSION, profile: null, journal: [], attempts: [] }),
    )
    const outcome = loadDocument()
    expect(outcome.recovered).toBe(false)
    expect(outcome.doc.version).toBe(DATA_VERSION)
  })
})

// jsdom espone localStorage come accessor: per simulare blocchi e quota si
// sostituisce la proprietà intera e la si ripristina a fine test.
interface FakeStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

function replaceLocalStorage(fake: FakeStorage | 'getter-throws') {
  const original = Object.getOwnPropertyDescriptor(window, 'localStorage')
  if (fake === 'getter-throws') {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError: accesso negato')
      },
    })
  } else {
    Object.defineProperty(window, 'localStorage', { configurable: true, value: fake })
  }
  return () => {
    if (original) Object.defineProperty(window, 'localStorage', original)
    else delete (window as unknown as { localStorage?: unknown }).localStorage
  }
}

function mapStorage(overrides: Partial<FakeStorage> = {}): FakeStorage & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
    ...overrides,
  }
}

describe('storage non disponibile o pieno', () => {
  it('saveDocument lancia AppError STORAGE_UNAVAILABLE se localStorage lancia', () => {
    const restore = replaceLocalStorage(mapStorage({
      setItem: () => {
        throw new Error('SecurityError')
      },
    }))
    try {
      expect(isStorageAvailable()).toBe(false)
      let caught: unknown
      try {
        saveDocument(emptyDocument())
      } catch (error) {
        caught = error
      }
      expect(caught).toBeInstanceOf(AppError)
      expect((caught as AppError).code).toBe('STORAGE_UNAVAILABLE')
      expect((caught as AppError).message).toContain('non è disponibile')
    } finally {
      restore()
    }
  })

  it('quota esaurita → STORAGE_FULL con messaggio actionable', () => {
    const fake = mapStorage({
      setItem: (key) => {
        if (key === STORAGE_KEY) throw new DOMException('exceeded', 'QuotaExceededError')
      },
    })
    const restore = replaceLocalStorage(fake)
    try {
      let caught: unknown
      try {
        saveDocument(emptyDocument())
      } catch (error) {
        caught = error
      }
      expect(caught).toBeInstanceOf(AppError)
      expect((caught as AppError).code).toBe('STORAGE_FULL')
      expect((caught as AppError).message.toLowerCase()).toContain('esaurito')
    } finally {
      restore()
    }
  })

  it('loadDocument non esplode se anche l’accesso a window.localStorage è negato: default volatili', () => {
    const restore = replaceLocalStorage('getter-throws')
    try {
      const outcome = loadDocument()
      expect(outcome.doc).toEqual(emptyDocument())
      expect(outcome.available).toBe(false)
    } finally {
      restore()
    }
  })
})

describe('removeDocument', () => {
  it('cancella la chiave principale', () => {
    saveDocument({ ...emptyDocument(), profile: { name: 'Test Test', belt_level: '5kyu', created_at: '2026-01-01T00:00:00.000Z' } })
    removeDocument()
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()
  })
})
