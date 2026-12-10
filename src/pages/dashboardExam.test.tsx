// Card "Prossimo grado" inbacheca: mostra requisiti reali dal programma e
// ore-a-diario autodichiarate, SENZA mai dichiarare idoneità automatica.

import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '../test/harness'
import DashboardPage from './app/DashboardPage'
import * as repo from '../store/repository'
import { __resetQuarantineFlag } from '../store/storage'

function App() {
  return (
    <Routes>
      <Route path="/app" element={<DashboardPage />} />
    </Routes>
  )
}

beforeEach(async () => {
  window.localStorage.clear()
  __resetQuarantineFlag()
  repo.reloadDocument()
  await repo.resetAll()
})

describe('prossimo grado in dashboard', () => {
  it('profilo 5° kyū → richiesta 4° kyū con requisiti esatti e nota autodichiarata', async () => {
    await repo.saveProfile({ name: 'Kaoru', belt_level: '5kyu' })
    await repo.createJournalEntry({
      date: '2026-12-01',
      duration_minutes: 90,
      feeling: 'buono',
      technique_ids: [],
      notes: null,
    })
    renderWithProviders(<App />, '/app')
    expect(await screen.findByRole('heading', { level: 2, name: 'Prossimo grado' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Prossimo grado' })).toBeInTheDocument()
    expect(screen.getByText('4° kyū')).toBeInTheDocument()
    expect(screen.getByText('minimo 60 ore di allenamento')).toBeInTheDocument()
    expect(screen.getByText('minimo 3 mesi dal conseguimento del 5° kyū')).toBeInTheDocument()
    expect(screen.getByText(/1\.5 ore/)).toBeInTheDocument()
    expect(screen.getByText(/autodichiarate/)).toBeInTheDocument()
    // Nessuna parola che suggerisca idoneità automatica.
    expect(screen.queryByText(/idoneo|ammesso|pronto per l’esame/i)).not.toBeInTheDocument()
    // Fonte citata.
    expect(screen.getByText(/compilato da Hiroshi Tada Sensei/)).toBeInTheDocument()
  })

  it('profilo shodan → nessun grado successivo inventato, rimanda al programma', async () => {
    await repo.saveProfile({ name: 'Maestro', belt_level: 'shodan' })
    renderWithProviders(<App />, '/app')
    expect(await screen.findByRole('heading', { level: 2, name: 'Prossimo grado' })).toBeInTheDocument()
    expect(screen.getByText(/1° Dan - Shodan/)).toBeInTheDocument()
    expect(screen.queryByText('minimo 200 ore di allenamento')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: '1° Dan - Shodan' })).toHaveAttribute('href', '/app/programma/shodan')
  })
})
