// Onboarding: due campi, zero credenziali. Si crea il profilo e si entra; le
// route legacy della versione full-stack devono portare qui, non al login.

import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '../test/harness'
import OnboardingPage from './OnboardingPage'
import * as repo from '../store/repository'
import { STORAGE_KEY } from '../model/types'
import { __resetQuarantineFlag } from '../store/storage'
import { RequireProfile } from '../state/RequireProfile'

function App() {
  return (
    <Routes>
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route path="/accesso" element={<RequireProfile><p>AREA PROTETTA</p></RequireProfile>} />
      <Route path="/registrati" element={<RequireProfile><p>AREA PROTETTA</p></RequireProfile>} />
      <Route path="/app" element={<RequireProfile><p>AREA PROTETTA</p></RequireProfile>} />
    </Routes>
  )
}

beforeEach(async () => {
  window.localStorage.clear()
  __resetQuarantineFlag()
  repo.reloadDocument()
  await repo.resetAll()
})

describe('onboarding del profilo locale', () => {
  it('mostra solo nome e cintura, e spiega la natura locale dei dati', async () => {
    renderWithProviders(<App />, '/onboarding')
    expect(await screen.findByRole('heading', { level: 1, name: 'Il tuo dojo, in questo browser' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Come ti chiami/i)).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Grado attuale' })).toBeInTheDocument()
    expect(screen.queryByLabelText(/password|email/i)).not.toBeInTheDocument()
    expect(screen.getByText(/restano salvati solo nel browser/i)).toBeInTheDocument()
  })

  it('rifiuta un nome troppo corto con errore in italiano', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, '/onboarding')
    await user.type(await screen.findByLabelText(/Come ti chiami/i), 'K')
    await user.click(screen.getByRole('button', { name: /Entra nel dojo/i }))
    expect(await screen.findByText('Inserisci un nome tra 2 e 80 caratteri.')).toBeInTheDocument()
    expect(await repo.getProfile()).toBeNull()
  })

  it('crea il profilo, lo persiste e fa entrare nell’area protetta', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, '/onboarding')
    await user.type(await screen.findByLabelText(/Come ti chiami/i), 'Kaoru')
    await user.click(screen.getByRole('radio', { name: /Shodan/ }))
    await user.click(screen.getByRole('button', { name: /Entra nel dojo/i }))
    expect(await screen.findByText('AREA PROTETTA')).toBeInTheDocument()
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)
    expect(saved.profile.name).toBe('Kaoru')
    expect(saved.profile.belt_level).toBe('shodan')
  })

  it('con profilo già presente rimanda diretto a /app', async () => {
    await repo.saveProfile({ name: 'Kaoru', belt_level: '4kyu' })
    renderWithProviders(<App />, '/onboarding')
    expect(await screen.findByText('AREA PROTETTA')).toBeInTheDocument()
  })

  it('le route legacy /accesso e /registrati atterrano sull’onboarding', async () => {
    const prima = renderWithProviders(<App />, '/accesso')
    expect(await screen.findByRole('heading', { name: 'Il tuo dojo, in questo browser' })).toBeInTheDocument()
    prima.unmount()
    renderWithProviders(<App />, '/registrati')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Il tuo dojo, in questo browser' }),
    ).toBeInTheDocument()
  })
})
