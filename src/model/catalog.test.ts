// Garantisce che il catalogo incorporato resti fedele al seed validato della
// versione full-stack e che la correzione locale dei quiz sia esatta.

import { describe, expect, it } from 'vitest'
import { BELTS, GLOSSARY, QUIZZES, TECHNIQUES } from './catalog.data'
import {
  getQuizContent,
  getQuizPublic,
  getTechnique,
  listBelts,
  listTechniques,
  scoreQuiz,
  searchGlossary,
} from './catalog'

describe('catalogo incorporato (derivato da backend/seed.py)', () => {
  it('contiene 7 cinture ordinate per grado, senza id duplicati', () => {
    expect(BELTS).toHaveLength(7)
    const ids = BELTS.map((belt) => belt.id)
    expect(new Set(ids).size).toBe(7)
    expect(ids).toContain('6kyu')
    expect(ids).toContain('shodan')
    const ordered = listBelts().map((belt) => belt.id)
    expect(ordered).toEqual([...ordered].sort((a, b) => {
      const pa = BELTS.find((x) => x.id === a)?.position ?? 99
      const pb = BELTS.find((x) => x.id === b)?.position ?? 99
      return pa - pb
    }))
  })

  it('contiene 14 tecniche con categorie valide, passaggi e gradi esistenti', () => {
    expect(TECHNIQUES).toHaveLength(14)
    const categorie = new Set(['immobilizzazione', 'proiezione', 'armi', 'ukemi'])
    const beltIds = new Set(BELTS.map((belt) => belt.id))
    for (const technique of TECHNIQUES) {
      expect(categorie.has(technique.category)).toBe(true)
      expect(Array.isArray(technique.steps) && technique.steps.length > 0).toBe(true)
      expect(typeof technique.tip === 'string' && technique.tip.length > 0).toBe(true)
      for (const level of technique.belt_levels ?? []) expect(beltIds.has(level)).toBe(true)
    }
  })

  it('contiene 40 termini di glossario con id univoci', () => {
    expect(GLOSSARY).toHaveLength(40)
    const ids = GLOSSARY.map((term) => term.id)
    expect(new Set(ids).size).toBe(40)
    for (const term of GLOSSARY) expect((term.translation ?? '').length).toBeGreaterThan(0)
  })

  it('contiene 3 quiz da 5/5/4 domande, un solo corretto per domanda e id coerenti', () => {
    expect(QUIZZES).toHaveLength(3)
    expect(QUIZZES.map((quiz) => quiz.questions.length)).toEqual([5, 5, 4])
    for (const quiz of QUIZZES) {
      const quizQuestionIds = new Set<string>()
      for (const question of quiz.questions) {
        expect(quizQuestionIds.has(question.id)).toBe(false)
        quizQuestionIds.add(question.id)
        expect(question.options.length).toBeGreaterThanOrEqual(3)
        const correct = question.options.filter((option) => option.correct)
        expect(correct).toHaveLength(1)
        expect(question.explanation.length).toBeGreaterThan(0)
        const optionIds = question.options.map((option) => option.id)
        expect(new Set(optionIds).size).toBe(optionIds.length)
      }
    }
  })

  it('la vista pubblica del quiz non espone le risposte nel payload UI', () => {
    const quiz = getQuizPublic('quiz-fondamenti')
    expect(quiz).toBeDefined()
    const json = JSON.stringify(quiz)
    expect(json).not.toContain('"correct"')
    for (const question of quiz?.questions ?? []) expect(json).not.toContain(question.id + '-spiegazione')
    // ma il contenuto completo per il correggitore locale esiste
    expect(getQuizContent('quiz-fondamenti')?.questions[0].options.some((o) => o.correct)).toBe(true)
  })
})

describe('letture e filtri del catalogo', () => {
  it('filtra le tecniche per categoria e grado come faceva GET /techniques', () => {
    const ukemi = listTechniques({ category: 'ukemi' })
    expect(ukemi).toHaveLength(2)
    const primoGrado = listTechniques({ beltLevel: '6kyu' })
    expect(primoGrado.map((t) => t.id).sort()).toEqual(['ikkyo', 'mae-ukemi', 'yoko-ukemi'])
    const filtrate = listTechniques({ category: 'immobilizzazione', beltLevel: '6kyu' })
    expect(filtrate.map((t) => t.id)).toEqual(['ikkyo'])
  })

  it('restituisce la tecnica completa solo per id esistenti', () => {
    expect(getTechnique('ikkyo')?.name).toBe('Ikkyo')
    expect(getTechnique('inesistente')).toBeUndefined()
  })

  it('cerca nel glossario ignorando maiuscole e accenti', () => {
    expect(searchGlossary('')).toHaveLength(40)
    expect(searchGlossary('RANDORI').map((t) => t.id)).toEqual(['randori'])
    expect(searchGlossary('riceve la tecnica').map((t) => t.id)).toEqual(['uke'])
    expect(searchGlossary('cintura').map((t) => t.id)).toEqual(['obi'])
    expect(searchGlossary('postura obliqua').length).toBeGreaterThan(0)
    expect(searchGlossary('non esiste niente del genere')).toHaveLength(0)
  })

  it('la correzione locale assegna punteggio, risposte esatte e spiegazioni', () => {
    const quiz = getQuizContent('quiz-fondamenti')
    const perfette = quiz!.questions.map((question) => ({
      question_id: question.id,
      option_id: question.options.find((option) => option.correct)!.id,
    }))
    const risultato = scoreQuiz('quiz-fondamenti', perfette)
    expect(risultato?.correct).toBe(5)
    expect(risultato?.score).toBe(100)
    expect(risultato?.answers[0].explanation).toBeTruthy()

    const sbagliata = [...perfette]
    const alternativa = quiz!.questions[0].options.find((option) => !option.correct)!.id
    sbagliata[0] = { question_id: quiz!.questions[0].id, option_id: alternativa }
    const meta = scoreQuiz('quiz-fondamenti', sbagliata)
    expect(meta?.correct).toBe(4)
    expect(meta?.score).toBe(80)
    expect(meta?.answers[0].is_correct).toBe(false)
    expect(meta?.answers[0].correct_option_id).toBe(perfette[0].option_id)
    expect(meta?.answers[0].selected_option_id).toBe(alternativa)
  })

  it('gestisce quiz sconosciuto e invii parziali', () => {
    expect(scoreQuiz('quiz-fantasma', [])).toBeNull()
    const vuoto = scoreQuiz('quiz-glossario', [])
    expect(vuoto?.correct).toBe(0)
    expect(vuoto?.total).toBe(4)
    expect(vuoto?.answers).toHaveLength(4)
    expect(vuoto?.answers[0].selected_option_id).toBeNull()
  })
})
