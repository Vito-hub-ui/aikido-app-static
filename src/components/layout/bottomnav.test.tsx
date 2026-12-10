// Dopo l'aggiunta di "Programma" la bottom nav ha 7 voci: devono restare tutte
// presenti con etichetta, il target touch è garantito dal CSS (≥44px), e al
// cambio route la voce attiva va in vista senza toccare focus né scroll della pagina.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppShell } from './AppShell'
import { ProfileProvider } from '../../state/ProfileContext'
import * as repo from '../../store/repository'
import { __resetQuarantineFlag } from '../../store/storage'

const LABELS = ['Bacheca', 'Tecniche', 'Glossario', 'Diario', 'Quiz', 'Programma', 'Profilo']

function Shell() {
  return (
    <Routes>
      <Route path="/app" element={<AppShell />}>
        <Route index element={<p>bacheca</p>} />
        <Route path="programma" element={<p>programma</p>} />
        <Route path="profilo" element={<p>profilo</p>} />
      </Route>
    </Routes>
  )
}

function renderShell(path = '/app') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <ProfileProvider>
        <MemoryRouterLike initialPath={path}>
          <Shell />
        </MemoryRouterLike>
      </ProfileProvider>
    </QueryClientProvider>,
  )
}

// Piccolo wrapper per non ripetere MemoryRouter ovunque.
import { MemoryRouter } from 'react-router-dom'
function MemoryRouterLike({ children, initialPath }: { children: React.ReactNode; initialPath: string }) {
  return <MemoryRouter initialEntries={[initialPath]}>{children}</MemoryRouter>
}

beforeEach(async () => {
  window.localStorage.clear()
  __resetQuarantineFlag()
  repo.reloadDocument()
  await repo.resetAll()
  await repo.saveProfile({ name: 'Kaoru', belt_level: '4kyu' })
})

describe('bottom nav a 7 voci', () => {
  it('espone tutte le voci con etichetta leggibile e href distinti', async () => {
    renderShell('/app')
    const nav = await screen.findByRole('navigation', { name: 'Navigazione principale (mobile)' })
    const links = within(nav).getAllByRole('link')
    expect(links).toHaveLength(7)
    const labels = links.map((link) => link.textContent?.trim() ?? '')
    expect(labels).toEqual(LABELS) // nessuna voce nascosta o troncata a vuoto
    const hrefs = links.map((link) => link.getAttribute('href'))
    expect(new Set(hrefs).size).toBe(7)
  })

  it('al cambio route porta la voce attiva in vista con scroll SOLO orizzontale della barra', async () => {
    const spy = vi.fn()
    Element.prototype.scrollTo = spy // jsdom: geometria assente, si simula

    const user = userEvent.setup()
    renderShell('/app')
    const nav = await screen.findByRole('navigation', { name: 'Navigazione principale (mobile)' })
    expect(within(nav).getByRole('link', { name: 'Bacheca' })).toHaveAttribute('aria-current', 'page')
    spy.mockClear()

    Object.defineProperty(nav, 'clientWidth', { configurable: true, value: 320 })
    Object.defineProperty(nav, 'scrollWidth', { configurable: true, value: 1000 })
    const programma = within(nav).getByRole('link', { name: 'Programma' })
    Object.defineProperty(programma, 'offsetLeft', { configurable: true, value: 780 })
    Object.defineProperty(programma, 'offsetWidth', { configurable: true, value: 72 })

    await user.click(programma)
    await screen.findByText('programma')

    expect(spy).toHaveBeenCalledTimes(1)
    const arg = spy.mock.calls[0][0] as ScrollToOptions
    // Nessun asse verticale/other: la pagina non può muoversi, solo la barra.
    expect(Object.keys(arg).sort()).toEqual(['behavior', 'left'])
    expect(arg.left).toBeGreaterThan(0)
    expect(arg.left).toBeLessThanOrEqual(680) // clampato a scrollWidth - clientWidth
    expect(arg.behavior).toBe('smooth')
    expect(within(nav).getByRole('link', { name: 'Programma' })).toHaveAttribute('aria-current', 'page')
  })

  it('il montaggio su deep link non sposta il focus e sistema la barra in tempo zero', async () => {
    const spy = vi.fn()
    Element.prototype.scrollTo = spy
    renderShell('/app/programma')
    await screen.findByText('programma')
    expect(document.activeElement).toBe(document.body)
    // Deep link: primo posizionamento 'auto' (niente animazione a pagina nuova).
    for (const call of spy.mock.calls) {
      expect(Object.keys(call[0]).sort()).toEqual(['behavior', 'left'])
    }
    const calls = spy.mock.calls.map((c) => (c[0] as ScrollToOptions).behavior)
    if (calls.length > 0) expect(calls[0]).toBe('auto')
  })

  it('in jsdom (no layout) non marca la barra come scrollabile e non esplode', async () => {
    renderShell('/app')
    const nav = await screen.findByRole('navigation', { name: 'Navigazione principale (mobile)' })
    expect(nav.getAttribute('data-scrollable')).toBeNull()
  })
})
