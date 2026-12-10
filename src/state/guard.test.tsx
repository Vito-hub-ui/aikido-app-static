// La guardia /app esiste per una sola ragione: c'è o non c'è un profilo locale.
// Niente sessioni: qui si verifica il redirect e il ritorno in scena dei dati.

import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '../test/harness'
import { RequireProfile } from './RequireProfile'
import * as repo from '../store/repository'
import { __resetQuarantineFlag } from '../store/storage'

beforeEach(async () => {
  window.localStorage.clear()
  __resetQuarantineFlag()
  repo.reloadDocument()
  await repo.resetAll()
})

function App() {
  return (
    <Routes>
      <Route path="/onboarding" element={<h1>ONBOARDING</h1>} />
      <Route path="/accesso" element={<RequireProfile><h1>ACCESSO-LEGACY</h1></RequireProfile>} />
      <Route
        path="/app"
        element={
          <RequireProfile>
            <h1>AREA PROTETTA</h1>
          </RequireProfile>
        }
      />
    </Routes>
  )
}

describe('RequireProfile', () => {
  it('senza profilo locale reindirizza all’onboarding, senza chiedere credenziali', async () => {
    renderWithProviders(<App />, '/app')
    expect(await screen.findByRole('heading', { name: 'ONBOARDING' })).toBeInTheDocument()
    expect(screen.queryByText('password')).not.toBeInTheDocument()
  })

  it('con profilo salvato rende l’area protetta', async () => {
    await repo.saveProfile({ name: 'Kaoru', belt_level: '4kyu' })
    renderWithProviders(<App />, '/app')
    expect(await screen.findByRole('heading', { name: 'AREA PROTETTA' })).toBeInTheDocument()
  })

  it('il reload della pagina riprova dal localStorage (nessuna sessione volatile)', async () => {
    await repo.saveProfile({ name: 'Kaoru', belt_level: '4kyu' })
    repo.reloadDocument()
    renderWithProviders(<App />, '/app')
    expect(await screen.findByRole('heading', { name: 'AREA PROTETTA' })).toBeInTheDocument()
  })
})
