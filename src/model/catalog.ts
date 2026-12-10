// Leture del catalogo incorporato: sostituiscono integralmente le GET HTTP
// della versione full-stack. Sono pure funzioni su dati statici, senza I/O.

import { BELTS, GLOSSARY, QUIZZES, TECHNIQUES } from './catalog.data'
import type {
  Belt,
  GlossaryTerm,
  QuizContent,
  QuizDetail,
  Technique,
  TechniqueSummary,
} from './types'

export function listBelts(): Belt[] {
  const sorted = [...BELTS]
  sorted.sort((a, b) => (a.position ?? 99) - (b.position ?? 99) || a.id.localeCompare(b.id))
  return sorted
}

export function beltById(id: string | undefined): Belt | undefined {
  if (!id) return undefined
  return BELTS.find((belt) => belt.id === id)
}

export function beltIds(): Set<string> {
  return new Set(BELTS.map((belt) => belt.id))
}

export function techniqueIds(): Set<string> {
  return new Set(TECHNIQUES.map((technique) => technique.id))
}

/** GET /techniques?category=&belt_level= → filtro locale, ordine di catalogo. */
export function listTechniques(options: { category?: string; beltLevel?: string } = {}): TechniqueSummary[] {
  const { category, beltLevel } = options
  return TECHNIQUES.filter((technique) => {
    if (category && technique.category !== category) return false
    if (beltLevel && !(technique.belt_levels ?? []).includes(beltLevel)) return false
    return true
  }).map(toSummary)
}

export function getTechnique(id: string): Technique | undefined {
  const found = TECHNIQUES.find((technique) => technique.id === id)
  if (!found) return undefined
  return { ...found, belt_levels: [...(found.belt_levels ?? [])], steps: [...(found.steps ?? [])] }
}

function toSummary(technique: Technique): TechniqueSummary {
  const { steps: _steps, tip: _tip, ...summary } = technique
  return { ...summary, belt_levels: [...(technique.belt_levels ?? [])] }
}

// Ricerca insensibile a maiuscole e accenti, come farebbe un ILIKE sul server.
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

/** GET /glossary?search= → filtro locale su termine, kanji, pronuncia, traduzione, categoria. */
export function searchGlossary(search: string): GlossaryTerm[] {
  const needle = normalize(search)
  if (!needle) return [...GLOSSARY]
  const words = needle.split(/\s+/).filter(Boolean)
  return GLOSSARY.filter((entry) => {
    const haystack = normalize(
      [entry.term, entry.kanji ?? '', entry.pronunciation ?? '', entry.translation ?? '', entry.category ?? ''].join(' '),
    )
    return words.every((word) => haystack.includes(word))
  })
}

export function quizIds(): Set<string> {
  return new Set(QUIZZES.map((quiz) => quiz.id))
}

export function getQuizContent(id: string): QuizContent | undefined {
  return QUIZZES.find((quiz) => quiz.id === id)
}

/** Vista pubblica del quiz: senza flags corrette né spiegazioni, che restano
 *  usate solo dal correggitore locale (sono comunque nel bundle). */
export function getQuizPublic(id: string): QuizDetail | undefined {
  const quiz = getQuizContent(id)
  if (!quiz) return undefined
  return {
    id: quiz.id,
    title: quiz.title,
    level: quiz.level,
    description: quiz.description,
    questions: quiz.questions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      options: question.options.map((option) => ({ id: option.id, text: option.text })),
    })),
  }
}

/** Corregge un invio in locale: un solo tentativo = una riga di answer per
 *  ogni domanda, con esito, risposta esatta e spiegazione. */
export function scoreQuiz(
  quizId: string,
  answers: Array<{ question_id: string; option_id: string }>,
): { correct: number; total: number; score: number; answers: Array<{
    question_id: string
    selected_option_id: string | null
    correct_option_id: string | null
    is_correct: boolean
    explanation: string
  }> } | null {
  const quiz = getQuizContent(quizId)
  if (!quiz) return null
  const picked = new Map<string, string>()
  for (const answer of answers) {
    if (!picked.has(answer.question_id)) picked.set(answer.question_id, answer.option_id)
  }
  let correct = 0
  const graded = quiz.questions.map((question) => {
    const selected = picked.get(question.id) ?? null
    const right = question.options.find((option) => option.correct) ?? question.options[0]
    const isCorrect = selected !== null && selected === right?.id
    if (isCorrect) correct += 1
    return {
      question_id: question.id,
      selected_option_id: selected,
      correct_option_id: right?.id ?? null,
      is_correct: isCorrect,
      explanation: question.explanation,
    }
  })
  const total = quiz.questions.length
  const score = total > 0 ? Math.round((correct / total) * 100) : 0
  return { correct, total, score, answers: graded }
}
