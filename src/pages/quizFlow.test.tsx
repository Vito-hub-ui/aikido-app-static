// Il quiz è ora interamente client: invio, correzione con spiegazioni e
// persistenza del tentativo devono aggiornare dashboard e lista quiz dallo
// stesso documento locale.

import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '../test/harness'
import QuizPlayPage from './app/QuizPlayPage'
import * as repo from '../store/repository'
import { getQuizContent } from '../model/catalog'
import { STORAGE_KEY } from '../model/types'
import { __resetQuarantineFlag } from '../store/storage'

function App() {
  return (
    <Routes>
      <Route path="/app/quiz/:id" element={<QuizPlayPage />} />
    </Routes>
  )
}

beforeEach(async () => {
  window.localStorage.clear()
  __resetQuarantineFlag()
  repo.reloadDocument()
  await repo.resetAll()
  await repo.saveProfile({ name: 'Kaoru', belt_level: '4kyu' })
})

describe('svolgimento e correzione client', () => {
  it('blocca l’invio finché restano domande senza risposta', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, '/app/quiz/quiz-glossario')
    await screen.findByRole('heading', { level: 1, name: 'Glossario essenziale' })
    // Si arriva all'ultima domanda: lì compare il pulsante di invio.
    for (let i = 0; i < 3; i += 1) await user.click(screen.getByRole('button', { name: /Avanti/ }))
    await user.click(screen.getByRole('button', { name: /Invia risposte/ }))
    expect(await screen.findByText(/Rispondi a tutte le domande prima di inviare/)).toBeInTheDocument()
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)
    expect(raw.attempts).toHaveLength(0)
  })

  it('risponde a tutto, invia, mostra correzioni spiegate e persiste il tentativo', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, '/app/quiz/quiz-glossario')
    await screen.findByRole('heading', { level: 1, name: 'Glossario essenziale' })

    const quiz = getQuizContent('quiz-glossario')!
    // Prima domanda sbagliata di proposito, il resto corretto: 3/4 = 75%.
    for (let index = 0; index < quiz.questions.length; index += 1) {
      const question = quiz.questions[index]
      const chosen =
        index === 0
          ? question.options.find((option) => !option.correct)!
          : question.options.find((option) => option.correct)!
      const radio = await screen.findByRole('radio', { name: chosen.text })
      await user.click(radio)
      const next = screen.queryByRole('button', { name: /Avanti/ })
      if (next) await user.click(next)
    }
    await user.click(screen.getByRole('button', { name: /Invia risposte/ }))

    expect(await screen.findByText('75%')).toBeInTheDocument()
    expect(screen.getByText('3/4 risposte esatte')).toBeInTheDocument()
    expect(screen.getAllByText(/Risposta esatta/).length).toBeGreaterThan(0)
    expect(screen.getByText(quiz.questions[0].explanation)).toBeInTheDocument()
    expect(screen.getByText(/Tentativo salvato in questo browser/)).toBeInTheDocument()

    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)
    expect(raw.attempts).toHaveLength(1)
    expect(raw.attempts[0].score).toBe(75)

    const stats = await repo.getStats()
    expect(stats.quizzes_taken).toBe(1)
    const quizList = await repo.listQuizzes()
    expect(quizList.find((q) => q.id === 'quiz-glossario')?.best_score).toBe(75)
  })

  it('dopo il risultato si può riprovare: nuovo tentativo, non sovrascrittura', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, '/app/quiz/quiz-fondamenti')
    const quiz = getQuizContent('quiz-fondamenti')!
    for (const question of quiz.questions) {
      const wrong = question.options.find((option) => !option.correct)!
      await user.click(await screen.findByRole('radio', { name: wrong.text }))
      const next = screen.queryByRole('button', { name: /Avanti/ })
      if (next) await user.click(next)
    }
    await user.click(screen.getByRole('button', { name: /Invia risposte/ }))
    await screen.findByText('0%')
    await user.click(screen.getByRole('button', { name: /Riprova il quiz/ }))
    await screen.findByRole('heading', { name: "Fondamenti dell'Aikido" })
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)
    expect(raw.attempts).toHaveLength(1)
  })
})
