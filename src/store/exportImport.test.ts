// Export/import = unico ponte con l'esterno. Si pretende: busta versionata,
// rifiuto totale di shape imprevisti, zero scrittura prima della conferma.

import { beforeEach, describe, expect, it } from 'vitest'
import { DATA_VERSION, STORAGE_KEY } from '../model/types'
import { emptyDocument } from './document'
import * as repo from './repository'
import {
  EXPORT_KIND,
  ImportError,
  buildEnvelope,
  exportFileName,
  parseImport,
  serializeExport,
} from './exportImport'
import { __resetQuarantineFlag } from './storage'

beforeEach(async () => {
  window.localStorage.clear()
  __resetQuarantineFlag()
  repo.reloadDocument()
  await repo.resetAll()
})

async function seedSample() {
  await repo.saveProfile({ name: 'Kaoru Tanaka', belt_level: '4kyu' })
  await repo.createJournalEntry({
    date: '2026-12-01',
    duration_minutes: 90,
    feeling: 'concentrato',
    technique_ids: ['ikkyo', 'nikyo'],
    notes: 'Leve in avanzamento',
  })
  // Chiavi corrette del seed: verifica indiretta che il bundling sia fedele.
  const correct = [
    'q-f1-a', 'q-f2-c', 'q-f3-a', 'q-f4-b', 'q-f5-a',
  ].map((option_id, i) => ({ question_id: `q-f${i + 1}`, option_id }))
  await repo.submitAttempt('quiz-fondamenti', correct)
}

describe('export', () => {
  it('serializza solo i campi previsti, con busta e versione', async () => {
    await seedSample()
    const envelope = buildEnvelope()
    expect(envelope.kind).toBe(EXPORT_KIND)
    expect(envelope.version).toBe(DATA_VERSION)
    expect(Object.keys(envelope).sort()).toEqual(
      ['attempts', 'exported_at', 'journal', 'kind', 'profile', 'version'],
    )
    expect(envelope.profile?.name).toBe('Kaoru Tanaka')
    expect(envelope.journal[0].technique_ids).toEqual(['ikkyo', 'nikyo'])
    expect(envelope.attempts[0].answers).toHaveLength(5)
  })

  it('il JSON esportato è reimportabile senza perdite (round-trip)', async () => {
    await seedSample()
    const text = serializeExport()
    const prima = repo.peekDocument()
    await repo.resetAll()
    expect(await repo.getProfile()).toBeNull()
    const { doc } = parseImport(text)
    repo.replaceDocument(doc)
    const dopo = repo.peekDocument()
    expect(dopo.profile).toEqual(prima.profile)
    expect(dopo.journal).toEqual(prima.journal)
    expect(dopo.attempts).toEqual(prima.attempts)
  })

  it('il nome file è ASCII-safe e datato', () => {
    expect(exportFileName(new Date(2026, 11, 9))).toBe('aikido-app-dati-2026-12-09.json')
  })
})

describe('import: validazione rigida prima di qualsiasi conferma', () => {
  it('rifiuta testo non JSON con messaggio italiano', () => {
    let caught: unknown
    try {
      parseImport('non-json-cio')
    } catch (error) {
      caught = error
    }
    expect(caught).toBeInstanceOf(ImportError)
    expect((caught as ImportError).message).toBe('Il file non contiene JSON valido.')
  })

  it('rifiuta array, null e tipo busta sconosciuto', () => {
    expect(() => parseImport('[1,2,3]')).toThrow(ImportError)
    expect(() => parseImport('null')).toThrow(ImportError)
    expect(() => parseImport(JSON.stringify({ kind: 'altro-export', version: 1 }))).toThrow(
      'non è un export di Aikido App',
    )
  })

  it('rifiuta versioni più recenti di quella supportata', () => {
    const busta = { kind: EXPORT_KIND, version: 42, profile: null, journal: [], attempts: [] }
    let caught: unknown
    try {
      parseImport(JSON.stringify(busta))
    } catch (error) {
      caught = error
    }
    expect((caught as ImportError).message).toContain('Versione')
  })

  it('rifiuta campi non previsti anche se annidati', () => {
    const busta = {
      kind: EXPORT_KIND,
      version: 1,
      profile: { name: 'Ok Ok', belt_level: '4kyu', created_at: '2026-01-01T00:00:00.000Z', email: 'truffa@esempio.it' },
      journal: [],
      attempts: [],
    }
    let caught: unknown
    try {
      parseImport(JSON.stringify(busta))
    } catch (error) {
      caught = error
    }
    const error = caught as ImportError
    expect(error).toBeInstanceOf(ImportError)
    expect(error.fieldError('email')).toBe('Campo non previsto «email».')
  })

  it('elenca i problemi con path leggibile (id duplicati, gradi inesistenti, date pazze)', () => {
    const busta = {
      kind: EXPORT_KIND,
      version: 1,
      profile: { name: 'Kaoru', belt_level: '12kyu', created_at: 'ieri' },
      journal: [
        {
          id: 'j-1',
          date: '2026-13-45',
          duration_minutes: 60,
          feeling: 'buono',
          technique_ids: ['ikkyo'],
          notes: null,
          created_at: '2026-01-01T00:00:00.000Z',
          updated_at: '2026-01-01T00:00:00.000Z',
        },
        {
          id: 'j-2',
          date: '2026-02-02',
          duration_minutes: 60,
          feeling: 'buono',
          technique_ids: ['ikkyo'],
          notes: null,
          created_at: '2026-01-01T00:00:00.000Z',
          updated_at: '2026-01-01T00:00:00.000Z',
        },
        {
          id: 'j-2',
          date: '2026-02-03',
          duration_minutes: 60,
          feeling: 'buono',
          technique_ids: ['ikkyo'],
          notes: null,
          created_at: '2026-01-01T00:00:00.000Z',
          updated_at: '2026-01-01T00:00:00.000Z',
        },
      ],
      attempts: [{ id: 'a-1', quiz_id: 'quiz-fantasma', score: 20, correct: 1, total: 5, created_at: '2026-01-01T00:00:00.000Z' }],
    }
    let caught: unknown
    try {
      parseImport(JSON.stringify(busta))
    } catch (error) {
      caught = error
    }
    const error = caught as ImportError
    const paths = error.issues.map((i) => i.path)
    expect(paths).toContain('profile.belt_level')
    expect(paths).toContain('profile.created_at')
    expect(paths).toContain('journal.0')
    expect(paths).toContain('journal.2.id') // ID duplicato sulla terza voce
    expect(paths.some((path) => path.startsWith('attempts.0'))).toBe(true)
  })

  it('rifiuta oltre i limiti (500 voci, 300 tentativi)', () => {
    const entries = Array.from({ length: 501 }, (_, i) => ({
      id: `j-${i}`,
      date: '2026-01-05',
      duration_minutes: 30,
      feeling: 'buono',
      technique_ids: [],
      notes: null,
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
    }))
    const busta = { kind: EXPORT_KIND, version: 1, profile: null, journal: entries, attempts: [] }
    expect(() => parseImport(JSON.stringify(busta))).toThrow(ImportError)

    const attempts = Array.from({ length: 301 }, (_, i) => ({
      id: `a-${i}`,
      quiz_id: 'quiz-fondamenti',
      score: 20,
      correct: 1,
      total: 5,
      answers: [],
      created_at: '2026-01-01T00:00:00.000Z',
    }))
    const busta2 = { kind: EXPORT_KIND, version: 1, profile: null, journal: [], attempts }
    expect(() => parseImport(JSON.stringify(busta2))).toThrow(ImportError)
  })

  it('un file enorme è rifiutato prima del parse profondo', () => {
    const enorme = 'x'.repeat(4 * 1024 * 1024 + 10)
    expect(() => parseImport(enorme)).toThrow('troppo grande')
  })

  it('HTML e script nel JSON restano testo inerte e non modificato', async () => {
    const payload = {
      ...emptyDocument(),
      kind: EXPORT_KIND,
      exported_at: new Date().toISOString(),
      profile: { name: 'Kaoru', belt_level: '4kyu', created_at: '2026-01-01T00:00:00.000Z' },
      journal: [
        {
          id: 'j-xss',
          date: '2026-01-02',
          duration_minutes: 30,
          feeling: 'buono' as const,
          technique_ids: [],
          notes: '<img src=x onerror=alert(1)><script>alert(2)</script>',
          created_at: '2026-01-01T00:00:00.000Z',
          updated_at: '2026-01-01T00:00:00.000Z',
        },
      ],
    }
    const { doc } = parseImport(JSON.stringify(payload))
    repo.replaceDocument(doc)
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)
    expect(raw.journal[0].notes).toBe('<img src=x onerror=alert(1)><script>alert(2)</script>')
    // Nessun elemento iniettato nel DOM della pagina di test durante il round-trip.
    expect(document.querySelector('script[src]')).toBeNull()
    expect(document.body.textContent).not.toContain('alert(1)')
  })

  it('l’anteprima riporta conteggi e profilo per la conferma', async () => {
    await seedSample()
    const text = serializeExport()
    await repo.resetAll()
    const { preview } = parseImport(text)
    expect(preview).toEqual({
      name: 'Kaoru Tanaka',
      belt: '4kyu',
      journalCount: 1,
      attemptsCount: 1,
      exportedAt: expect.any(String),
    })
  })
})
