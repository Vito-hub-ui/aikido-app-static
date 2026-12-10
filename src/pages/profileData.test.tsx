// Profilo statico: modifica dati, export JSON, import con anteprima+conferma,
// reset con conferma esplicita. Verifica anche che niente parli di sessioni.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '../test/harness'
import ProfilePage from './app/ProfilePage'
import * as repo from '../store/repository'
import { buildEnvelope } from '../store/exportImport'
import { STORAGE_KEY } from '../model/types'
import { __resetQuarantineFlag } from '../store/storage'

function App() {
  return (
    <Routes>
      <Route path="/app/profilo" element={<ProfilePage />} />
      <Route path="/onboarding" element={<h1>ONBOARDING</h1>} />
    </Routes>
  )
}

const blobCalls: Blob[] = []
let clickSpy: ReturnType<typeof vi.spyOn>

beforeEach(async () => {
  window.localStorage.clear()
  __resetQuarantineFlag()
  repo.reloadDocument()
  await repo.resetAll()
  await repo.saveProfile({ name: 'Kaoru Tanaka', belt_level: '4kyu' })
  await repo.createJournalEntry({
    date: '2026-12-01',
    duration_minutes: 60,
    feeling: 'buono',
    technique_ids: ['ikkyo'],
    notes: null,
  })
  blobCalls.length = 0
  URL.createObjectURL = vi.fn((blob: Blob) => {
    blobCalls.push(blob)
    return 'blob:fake-url'
  }) as typeof URL.createObjectURL
  URL.revokeObjectURL = vi.fn() as typeof URL.revokeObjectURL
  clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('modifica del profilo locale', () => {
  it('nessun campo email/password e nessun pulsante di logout di sessione', async () => {
    renderWithProviders(<App />, '/app/profilo')
    expect(await screen.findByRole('heading', { level: 1, name: 'Profilo' })).toBeInTheDocument()
    expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/password/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /esci|logout/i })).not.toBeInTheDocument()
    expect(screen.getByText(/vivono solo nello storage di questo browser/i)).toBeInTheDocument()
  })

  it('aggiorna nome e cintura persistendo nel documento locale', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, '/app/profilo')
    const nameInput = await screen.findByLabelText(/^Nome/)
    await user.clear(nameInput)
    await user.type(nameInput, 'Kaoru Cambio')
    await user.click(screen.getByRole('radio', { name: 'Shodan' }))
    await user.click(screen.getByRole('button', { name: /Salva profilo/ }))
    expect(await screen.findByText('Profilo aggiornato: resta salvato in questo browser.')).toBeInTheDocument()
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)
    expect(saved.profile.name).toBe('Kaoru Cambio')
    expect(saved.profile.belt_level).toBe('shodan')
  })
})

describe('export JSON', () => {
  it('scarica la busta versionata con i dati correnti', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, '/app/profilo')
    await user.click(await screen.findByRole('button', { name: /Esporta JSON/ }))
    expect(clickSpy).toHaveBeenCalledTimes(1)
    expect(blobCalls).toHaveLength(1)
    const text = await blobCalls[0].text()
    const envelope = buildEnvelope()
    const parsed = JSON.parse(text)
    expect(parsed.kind).toBe('aikido-app-static/export')
    expect(parsed.version).toBe(envelope.version)
    expect(parsed.profile.name).toBe('Kaoru Tanaka')
    expect(parsed.journal).toHaveLength(1)
    expect(screen.getByRole('button', { name: /Esporta JSON/ })).toBeInTheDocument()
  })
})

describe('import JSON con anteprima e conferma', () => {
  it('mostra l’anteprima e non tocca nulla finché non si conferma', async () => {
    const user = userEvent.setup()
    const before = window.localStorage.getItem(STORAGE_KEY)
    const validExport = JSON.stringify(buildEnvelope({
      ...repo.peekDocument(),
      profile: { name: 'Importato Importi', belt_level: 'shodan', created_at: '2025-01-01T00:00:00.000Z' },
      journal: [],
      attempts: [],
    }))
    renderWithProviders(<App />, '/app/profilo')
    await user.upload(screen.getByTestId('import-file'), new File([validExport], 'dati.json', { type: 'application/json' }))

    expect(await screen.findByText(/Controlla prima di sostituire/)).toBeInTheDocument()
    expect(screen.getByText('Importato Importi')).toBeInTheDocument()
    // Non distruttivo: storage invariato prima della conferma.
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(before)

    await user.click(screen.getByRole('button', { name: /Conferma e importa/ }))
    expect(await screen.findByText(/Dati importati/)).toBeInTheDocument()
    const after = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)
    expect(after.profile.name).toBe('Importato Importi')
    expect(after.journal).toHaveLength(0)
  })

  it('rifiuta file invalidi con errori visibili e storage intatto', async () => {
    const user = userEvent.setup()
    const before = window.localStorage.getItem(STORAGE_KEY)
    renderWithProviders(<App />, '/app/profilo')
    await user.upload(
      screen.getByTestId('import-file'),
      new File(['{"kind":"altro","version":1}'], 'sbagliato.json', { type: 'application/json' }),
    )
    expect(await screen.findByText(/Importazione non riuscita/)).toBeInTheDocument()
    expect(screen.getByText(/non è un export di Aikido App/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Conferma e importa/ })).not.toBeInTheDocument()
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(before)
  })

  it('elenca i problemi di validazione quando il file è quasi valido', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, '/app/profilo')
    const busta = {
      ...buildEnvelope(),
      profile: { name: 'X', belt_level: '4kyu', created_at: '2026-01-01T00:00:00.000Z' },
    }
    await user.upload(
      screen.getByTestId('import-file'),
      new File([JSON.stringify(busta)], 'quasi.json', { type: 'application/json' }),
    )
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/profile\.name/)).toBeInTheDocument()
  })
})

describe('reset con conferma esplicita', () => {
  it('due clic consapevoli: prima l’avviso, poi azzeramento e ritorno all’onboarding', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, '/app/profilo')
    await user.click(await screen.findByRole('button', { name: /Reset dati locali/ }))
    expect(screen.getByText('Eliminare tutto dal browser?')).toBeInTheDocument()

    // Annullabile: la cancellazione non è automatica.
    await user.click(screen.getByRole('button', { name: 'Annulla' }))
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /Reset dati locali/ }))
    await user.click(screen.getByRole('button', { name: /Sì, elimina tutto/ }))
    expect(await screen.findByRole('heading', { name: 'ONBOARDING' })).toBeInTheDocument()
    const doc = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)
    expect(doc.profile).toBeNull()
    expect(doc.journal).toHaveLength(0)
    expect(doc.attempts).toHaveLength(0)
  })
})
