// Render e navigazione della pagina Programma: selettore accessibile, deep link
// per grado, attribuzione della fonte e disclaimer, raggruppamenti fedeli.

import { beforeEach, describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '../test/harness'
import ProgrammaPage from './app/ProgrammaPage'
import * as repo from '../store/repository'
import { __resetQuarantineFlag } from '../store/storage'

function App() {
  return (
    <Routes>
      <Route path="/app/programma" element={<ProgrammaPage />} />
      <Route path="/app/programma/:gradeId" element={<ProgrammaPage />} />
    </Routes>
  )
}

beforeEach(async () => {
  window.localStorage.clear()
  __resetQuarantineFlag()
  repo.reloadDocument()
  await repo.resetAll()
  await repo.saveProfile({ name: 'Kaoru', belt_level: '5kyu' })
})

describe('/app/programma (panoramica)', () => {
  it('mostra attribuzione, disclaimer e le 7 card dei gradi', async () => {
    renderWithProviders(<App />, '/app/programma')
    expect(
      await screen.findByText('Fonte: Aikikai d’Italia — Programma di Esami, compilato da Hiroshi Tada Sensei.'),
    ).toBeInTheDocument()
    expect(await screen.findByText(/decide il Responsabile di dōjō/)).toBeInTheDocument()
    for (const label of ['6° kyū', '5° kyū', '4° kyū', '3° kyū', '2° kyū', '1° kyū', '1° Dan - Shodan']) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0)
    }
    const counts = screen.getAllByText(/\d+ voci nel programma/)
    expect(counts).toHaveLength(7)
    expect(screen.getByText('13 voci nel programma')).toBeInTheDocument() // 6° kyū: 8+5
    expect(screen.getByText('57 voci nel programma')).toBeInTheDocument() // 2° kyū completo
  })

  it('il selettore è un radiogroup accessibile con 7 gradi', async () => {
    renderWithProviders(<App />, '/app/programma')
    const group = await screen.findByRole('radiogroup', { name: 'Grado d’esame' })
    expect(within(group).getAllByRole('radio')).toHaveLength(7)
  })

  it('scegliendo un grado dal selettore si apre la sua scheda', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, '/app/programma')
    await user.click(await screen.findByRole('radio', { name: '2° kyū' }))
    expect(await screen.findByRole('heading', { level: 2, name: '2° kyū' })).toBeInTheDocument()
    expect(screen.getByText('Hanmihantachiwaza - uke in piedi, tori in ginocchio')).toBeInTheDocument()
    expect(screen.getByText('tenchinage (irimi e tenkan)')).toBeInTheDocument()
  })
})

describe('/app/programma/:gradeId (deep link)', () => {
  it('shodan: sezioni Aikidō/Aikiken/Aikijō, requisiti con età e nota', async () => {
    renderWithProviders(<App />, '/app/programma/shodan')
    expect(await screen.findByRole('heading', { level: 2, name: '1° Dan - Shodan' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Aikiken' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Aikijō' })).toBeInTheDocument()
    expect(screen.getByText('tsuki tantōdori jiyūwaza')).toBeInTheDocument()
    expect(screen.getByText('movimento n° 1 da soli e ai-awase')).toBeInTheDocument()
    expect(screen.getByText('età minima 15 anni')).toBeInTheDocument()
    expect(screen.getByText(/Commissione Esaminatrice/)).toBeInTheDocument()
  })

  it('6° kyū: raggruppa le combinazioni sotto l’attacco katatetori aihanmi', async () => {
    renderWithProviders(<App />, '/app/programma/6kyu')
    const attack = await screen.findByText('katatetori aihanmi')
    const group = attack.closest<HTMLElement>('.exam-attack-group')!
    expect(within(group).getAllByRole('listitem')).toHaveLength(5)
    expect(within(group).getByText('ikkyō (omote e ura)')).toBeInTheDocument()
    expect(within(group).getByText('uchikaitensankyō (omote e ura)')).toBeInTheDocument()
  })

  it('gradeId sconosciuto ricade sulla panoramica, senza errori', async () => {
    renderWithProviders(<App />, '/app/programma/9dan')
    expect(await screen.findByText(/Panoramica dei sette gradi/)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('richiama la natura complementare di tecniche/glossario/quiz', async () => {
    renderWithProviders(<App />, '/app/programma/4kyu')
    expect(
      await screen.findByText(/non sostituiscono né simulano il programma ufficiale/),
    ).toBeInTheDocument()
  })
})

describe('riquadro ashisabaki (14 movimenti)', () => {
  it('nella scheda Shodan elenca titolo, gruppi e tutti i movimenti 1-14', async () => {
    renderWithProviders(<App />, '/app/programma/shodan')
    expect(
      await screen.findByRole('heading', { level: 3, name: 'Ashisabaki: i 14 movimenti dei piedi' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Movimenti su una linea')).toBeInTheDocument()
    expect(screen.getByText('Movimenti su due linee')).toBeInTheDocument()
    for (const n of ['1', '2a', '2b', '3a', '3b', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14']) {
      expect(screen.getByText(n, { selector: '.ashisabaki-n' })).toBeInTheDocument()
    }
    expect(screen.getByText('ayumi ashi')).toBeInTheDocument()
    expect(screen.getByText('hanmi hantachi kaiten e tenkan')).toBeInTheDocument()
    expect(
      screen.getByText(/orologio: 6 spostamenti da un punto centrale/),
    ).toBeInTheDocument()
    expect(screen.getByText('(comprende ushiro tenkan con variazioni)')).toBeInTheDocument()
  })

  it('il preparatorio Shodan rimanda al riquadro, non a «pag 32»', async () => {
    renderWithProviders(<App />, '/app/programma/shodan')
    const prepItem = await screen.findByText('i 14 movimenti sono nel riquadro dedicato più sotto')
    expect(prepItem).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/pag(?:ina)?\s*32/)
  })

  it('gli altri gradi non mostrano il riquadro', async () => {
    renderWithProviders(<App />, '/app/programma/6kyu')
    await screen.findByRole('heading', { level: 2, name: '6° kyū' })
    expect(
      screen.queryByRole('heading', { name: 'Ashisabaki: i 14 movimenti dei piedi' }),
    ).not.toBeInTheDocument()
  })
})
