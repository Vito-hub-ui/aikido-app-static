// Il repository è l'unico stato dell'app: qui si verifica che profilo, diario,
// tentativi e statistiche vivano dello stesso documento e restino coerenti
// dopo ogni operazione (il contratto che la UI chiede via TanStack Query).

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEY } from '../model/types'
import { QUIZZES } from '../model/catalog.data'
import { AppError } from '../lib/errors'
import { emptyDocument } from './document'
import * as repo from './repository'
import { __resetQuarantineFlag } from './storage'
import type { AttemptResult, JournalEntry, JournalEntryInput } from '../model/types'

function baseInput(overrides: Partial<JournalEntryInput> = {}): JournalEntryInput {
  return {
    date: '2026-12-01',
    duration_minutes: 60,
    feeling: 'buono',
    technique_ids: ['ikkyo', 'shihonage'],
    notes: 'Leve dolci',
    ...overrides,
  }
}

function correctAnswers(quizId: string): Array<{ question_id: string; option_id: string }> {
  const quiz = QUIZZES.find((q) => q.id === quizId)!
  return quiz.questions.map((question) => ({
    question_id: question.id,
    option_id: question.options.find((option) => option.correct)!.id,
  }))
}

async function expectAppError(promise: Promise<unknown>, code: string): Promise<AppError> {
  const error = await promise.catch((e: unknown) => e)
  expect(error).toBeInstanceOf(AppError)
  expect((error as AppError).code).toBe(code)
  return error as AppError
}

beforeEach(async () => {
  window.localStorage.clear()
  __resetQuarantineFlag()
  repo.reloadDocument()
  await repo.resetAll()
})

describe('profilo locale (sostituisce login/registrazione)', () => {
  it('parte vuoto: nessuna autenticazione implicita', async () => {
    expect(await repo.getProfile()).toBeNull()
  })

  it('salva nome e cintura nello storage versionato', async () => {
    const profile = await repo.saveProfile({ name: ' Kaoru ', belt_level: '4kyu' })
    expect(profile.name).toBe('Kaoru')
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)
    expect(raw.version).toBe(1)
    expect(raw.profile.belt_level).toBe('4kyu')
    expect(await repo.getProfile()).toEqual(profile)
  })

  it('rifiuta nomi fuori misura con errori di campo italiani', async () => {
    const error = await expectAppError(repo.saveProfile({ name: 'K', belt_level: '4kyu' }), 'VALIDATION_ERROR')
    expect(error.fieldError('name')).toContain('2 e 80 caratteri')
  })

  it('rifiuta gradi inesistenti nel catalogo', async () => {
    await expectAppError(repo.saveProfile({ name: 'Kaoru', belt_level: 'cintura-di-cartone' }), 'VALIDATION_ERROR')
  })

  it('aggiornare il profilo conserva created_at e le altre raccolte', async () => {
    const primo = await repo.saveProfile({ name: 'Kaoru', belt_level: '4kyu' })
    await repo.createJournalEntry(baseInput())
    const secondo = await repo.saveProfile({ name: 'Kaoru Cambio', belt_level: 'shodan' })
    expect(secondo.created_at).toBe(primo.created_at)
    expect((await repo.listJournal()).length).toBe(1)
  })
})

describe('diario: CRUD completo sullo stesso documento', () => {
  it('crea voci con id e timestamp e le legge in ordine cronologico inverso', async () => {
    const prima = await repo.createJournalEntry(baseInput({ date: '2026-11-01' }))
    const seconda = await repo.createJournalEntry(baseInput({ date: '2026-12-05' }))
    expect(prima.id).not.toBe(seconda.id)
    expect(prima.created_at).toBeTruthy()
    const entries = await repo.listJournal()
    expect(entries.map((e) => e.date)).toEqual(['2026-12-05', '2026-11-01'])
  })

  it('aggiorna una voce preservando id e created_at, e aggiornato updated_at', async () => {
    const entry = await repo.createJournalEntry(baseInput())
    await vi.waitFor(async () => {
      const updated = await repo.updateJournalEntry(entry.id, baseInput({ duration_minutes: 90 }))
      expect(updated.id).toBe(entry.id)
      expect(updated.duration_minutes).toBe(90)
      expect(updated.created_at).toBe(entry.created_at)
      expect(Date.parse(updated.updated_at)).toBeGreaterThanOrEqual(Date.parse(entry.updated_at))
    })
  })

  it('elimina solo la voce richiesta', async () => {
    const una = await repo.createJournalEntry(baseInput({ date: '2026-12-01' }))
    await repo.createJournalEntry(baseInput({ date: '2026-12-02' }))
    await repo.deleteJournalEntry(una.id)
    const restanti = await repo.listJournal()
    expect(restanti).toHaveLength(1)
    expect(restanti[0].date).toBe('2026-12-02')
  })

  it('valida: date future, durata fuori range, feeling errato, tecniche ignote', async () => {
    await expectAppError(repo.createJournalEntry(baseInput({ date: '2099-01-01' })), 'VALIDATION_ERROR')
    await expectAppError(repo.createJournalEntry(baseInput({ duration_minutes: 0 })), 'VALIDATION_ERROR')
    await expectAppError(repo.createJournalEntry(baseInput({ duration_minutes: 9999 })), 'VALIDATION_ERROR')
    await expectAppError(repo.createJournalEntry(baseInput({ feeling: 'ebete' as never })), 'VALIDATION_ERROR')
    await expectAppError(repo.createJournalEntry(baseInput({ technique_ids: ['tecnica-fantasma'] })), 'VALIDATION_ERROR')
    await expectAppError(repo.createJournalEntry(baseInput({ notes: 'x'.repeat(5001) })), 'VALIDATION_ERROR')
    expect(await repo.listJournal()).toHaveLength(0)
  })

  it('rifiuta update/delete di voci inesistenti con NOT_FOUND', async () => {
    await expectAppError(repo.updateJournalEntry('j-serve', baseInput()), 'NOT_FOUND')
    await expectAppError(repo.deleteJournalEntry('j-serve'), 'NOT_FOUND')
  })

  it('respinge l\'update e il delete di voci inesistenti senza toccare le altre', async () => {
    await repo.createJournalEntry(baseInput())
    await expectAppError(repo.updateJournalEntry('nope', baseInput()), 'NOT_FOUND')
    await expectAppError(repo.deleteJournalEntry('nope'), 'NOT_FOUND')
    expect(await repo.listJournal()).toHaveLength(1)
  })
})

describe('statistiche calcolate dai dati locali', () => {
  it('contano sessioni, minuti e quiz dopo ogni operazione', async () => {
    expect(await repo.getStats()).toMatchObject({ sessions: 0, total_minutes: 0, quizzes_taken: 0 })
    await repo.createJournalEntry(baseInput({ duration_minutes: 45 }))
    await repo.createJournalEntry(baseInput({ date: '2026-12-03', duration_minutes: 75 }))
    await repo.submitAttempt('quiz-fondamenti', correctAnswers('quiz-fondamenti'))
    const stats = await repo.getStats()
    expect(stats).toMatchObject({ sessions: 2, total_minutes: 120, quizzes_taken: 1 })
    expect(stats.recent_quizzes?.[0]).toMatchObject({ quiz_id: 'quiz-fondamenti', score: 100, correct: 5, total: 5 })
  })

  it('recent_quizzes tiene al più 5 tentativi ordinati dal più recente', async () => {
    for (let i = 0; i < 7; i += 1) {
      await repo.submitAttempt('quiz-fondamenti', correctAnswers('quiz-fondamenti'))
    }
    const stats = await repo.getStats()
    expect(stats.recent_quizzes).toHaveLength(5)
    expect(stats.quizzes_taken).toBe(7)
    const dates = stats.recent_quizzes!.map((a) => a.created_at)
    expect([...dates].sort().reverse()).toEqual(dates)
  })
})

describe('quiz: valutazione client e tentativi persistenti', () => {
  it('salva il tentativo con correzioni e spiegazioni, visibile dopo il reload', async () => {
    const quiz = QUIZZES.find((q) => q.id === 'quiz-glossario')!
    const answers = quiz.questions.map((question, index) => ({
      question_id: question.id,
      option_id: index === 0
        ? question.options.find((option) => !option.correct)!.id
        : question.options.find((option) => option.correct)!.id,
    }))
    const attempt = await repo.submitAttempt('quiz-glossario', answers)
    expect(attempt.total).toBe(4)
    expect(attempt.correct).toBe(3)
    expect(attempt.score).toBe(75)
    expect(attempt.answers).toHaveLength(4)
    expect(attempt.answers![0].is_correct).toBe(false)
    expect(attempt.answers![0].explanation).toBeTruthy()

    repo.reloadDocument()
    const [persistito] = await repo.listAttempts()
    expect(persistito).toEqual(expect.objectContaining({ id: attempt.id, score: 75 }))
  })

  it('quiz inesistente → NOT_FOUND, invio vuoto viene comunque corretto', async () => {
    await expectAppError(repo.submitAttempt('quiz-fantasma', []), 'NOT_FOUND')
    const vuoto = await repo.submitAttempt('quiz-tecniche', [])
    expect(vuoto.score).toBe(0)
    expect(vuoto.answers).toHaveLength(5)
  })

  it('lista quiz con record e numero di tentativi dallo stesso stato', async () => {
    await repo.submitAttempt('quiz-fondamenti', correctAnswers('quiz-fondamenti'))
    const parziale = QUIZZES.find((q) => q.id === 'quiz-fondamenti')!.questions.map((question) => ({
      question_id: question.id,
      option_id: question.options.find((option) => !option.correct)!.id,
    }))
    await repo.submitAttempt('quiz-fondamenti', parziale)
    const quizzes = await repo.listQuizzes()
    const fondamenti = quizzes.find((q) => q.id === 'quiz-fondamenti')!
    expect(fondamenti.attempts).toBe(2)
    expect(fondamenti.best_score).toBe(100)
    const glossario = quizzes.find((q) => q.id === 'quiz-glossario')!
    expect(glossario.attempts).toBe(0)
    expect(glossario.best_score).toBeNull()
  })

  it('il tetto tentativi scarta i più vecchi senza superare il limite', async () => {
    const tentativi: AttemptResult[] = Array.from({ length: 300 }, (_, i) => ({
      id: `a-${i}`,
      quiz_id: 'quiz-fondamenti',
      score: 50,
      correct: 2,
      total: 5,
      answers: [],
      created_at: new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString(),
    }))
    repo.replaceDocument({ ...emptyDocument(), attempts: tentativi })
    await repo.submitAttempt('quiz-tecniche', correctAnswers('quiz-tecniche'))
    const attempts = await repo.listAttempts()
    expect(attempts).toHaveLength(300)
    expect(attempts.some((a) => a.id === 'a-0')).toBe(false)
  })
})

describe('notifiche di commit (stato condiviso UI)', () => {
  it('ogni scrittura notifica i listener; unsubscribe funziona', async () => {
    const listener = vi.fn()
    const unsubscribe = repo.subscribe(listener)
    await repo.createJournalEntry(baseInput())
    expect(listener).toHaveBeenCalledTimes(1)
    await repo.deleteJournalEntry((await repo.listJournal())[0].id)
    expect(listener).toHaveBeenCalledTimes(2)
    unsubscribe()
    await repo.createJournalEntry(baseInput())
    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('i dati scritti sono leggibili anche da un secondo consumer (reload)', async () => {
    await repo.createJournalEntry(baseInput())
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!) as { journal: JournalEntry[] }
    expect(raw.journal[0].technique_ids).toEqual(['ikkyo', 'shihonage'])
  })
})

describe('replaceDocument (target dell’import confermato)', () => {
  it('rifiuta documenti invalidi con errori di campo e non tocca nulla', async () => {
    await repo.saveProfile({ name: 'Kaoru', belt_level: '4kyu' })
    let caught: unknown
    try {
      await repo.replaceDocument({
        version: 1,
        profile: null,
        journal: [{ id: 'j1' } as never],
        attempts: [],
      })
    } catch (error) {
      caught = error
    }
    expect(caught).toBeInstanceOf(AppError)
    expect((caught as AppError).code).toBe('VALIDATION_ERROR')
    // Non distruttivo prima della conferma: il documento in storage è intatto.
    repo.reloadDocument()
    expect((await repo.getProfile())?.name).toBe('Kaoru')
  })

  it('applica un documento valido e coerente', async () => {
    const doc = {
      ...emptyDocument(),
      profile: { name: 'Nuovo Nuovo', belt_level: 'shodan', created_at: '2025-01-01T00:00:00.000Z' },
    }
    await repo.replaceDocument(doc)
    const profile = await repo.getProfile()
    expect(profile?.name).toBe('Nuovo Nuovo')
    expect((await repo.getStats()).sessions).toBe(0)
  })
})
