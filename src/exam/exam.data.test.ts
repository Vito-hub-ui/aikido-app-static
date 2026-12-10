// Integrità della trascrizione del "Programma di Esami" (Aikikai d'Italia,
// compilato da Hiroshi Tada Sensei): conteggi per grado/sezione, requisiti
// esatti, voci rappresentative e normalizzazioni dei refusi ammesse.

import { describe, expect, it } from 'vitest'
import {
  ASHISABAKI_GROUPS,
  ASHISABAKI_INTRO,
  ASHISABAKI_TITLE,
  EXAM_GRADES,
  EXAM_SOURCE_ATTRIBUTION,
  ashisabakiItems,
} from './exam.data'

const EXPECTED_COUNTS: Record<string, Record<string, number>> = {
  '6kyu': { preparatori: 8, tachiwaza: 5 },
  '5kyu': { preparatori: 4, tachiwaza: 8, suwariwaza: 4 },
  '4kyu': { preparatori: 3, tachiwaza: 18, suwariwaza: 4 },
  '3kyu': { preparatori: 2, tachiwaza: 32, suwariwaza: 6, ushirowaza: 6 },
  '2kyu': { preparatori: 1, tachiwaza: 36, ushirowaza: 9, hanmihantachiwaza: 3, suwariwaza: 8 },
  '1kyu': { preparatori: 3, tachiwaza: 37, ushirowaza: 11, hanmihantachiwaza: 5, suwariwaza: 7 },
  'shodan': { preparatori: 2, aikido: 5, aikiken: 2, aikijo: 2 },
}

const EXPECTED_REQUIREMENTS: Record<string, { hours: number; months: number | null; from: string | null; age?: number }> = {
  '6kyu': { hours: 20, months: 2, from: null },
  '5kyu': { hours: 20, months: 2, from: '6kyu' },
  '4kyu': { hours: 60, months: 3, from: '5kyu' },
  '3kyu': { hours: 90, months: 4, from: '4kyu' },
  '2kyu': { hours: 100, months: 4, from: '3kyu' },
  '1kyu': { hours: 120, months: 5, from: '2kyu' },
  'shodan': { hours: 200, months: 12, from: '1kyu', age: 15 },
}

function sectionRows(gradeId: string, sectionId: string) {
  const grade = EXAM_GRADES.find((g) => g.id === gradeId)!
  const section = grade.sections.find((s) => s.id === sectionId)!
  return (section.preparatori?.length ?? 0) + (section.combinations?.length ?? 0) + (section.list?.length ?? 0)
}

function hasCombo(gradeId: string, sectionId: string, attack: string, technique: string): boolean {
  const grade = EXAM_GRADES.find((g) => g.id === gradeId)!
  const section = grade.sections.find((s) => s.id === sectionId)
  return (section?.combinations ?? []).some((c) => c.attack === attack && c.technique === technique)
}

describe('struttura generale del programma', () => {
  it('copre esattamente 7 gradi dal 6° kyū allo Shodan, in ordine', () => {
    expect(EXAM_GRADES.map((g) => g.id)).toEqual([
      '6kyu', '5kyu', '4kyu', '3kyu', '2kyu', '1kyu', 'shodan',
    ])
    expect(EXAM_GRADES.map((g) => g.position)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('ogni grado ha almeno una sezione e le sezioni hanno titolo non vuoto', () => {
    for (const grade of EXAM_GRADES) {
      expect(grade.sections.length).toBeGreaterThanOrEqual(1)
      for (const section of grade.sections) {
        expect(section.title.trim().length).toBeGreaterThan(0)
        const rows = (section.preparatori?.length ?? 0) + (section.combinations?.length ?? 0) + (section.list?.length ?? 0)
        expect(rows, `${grade.id}/${section.id} vuota`).toBeGreaterThan(0)
      }
    }
  })

  it('l’attribuzione della fonte è presente e corretta', () => {
    expect(EXAM_SOURCE_ATTRIBUTION).toBe(
      'Fonte: Aikikai d’Italia — Programma di Esami, compilato da Hiroshi Tada Sensei.',
    )
  })

  it('i conteggi per grado e sezione corrispondono alla trascrizione del PDF', () => {
    for (const [gradeId, sections] of Object.entries(EXPECTED_COUNTS)) {
      const grade = EXAM_GRADES.find((g) => g.id === gradeId)
      expect(grade, `grado ${gradeId} mancante`).toBeDefined()
      expect(grade!.sections.map((s) => s.id).sort()).toEqual(Object.keys(sections).sort())
      for (const [sectionId, count] of Object.entries(sections)) {
        expect(sectionRows(gradeId, sectionId), `${gradeId}.${sectionId}`).toBe(count)
      }
    }
    const totale = Object.values(EXPECTED_COUNTS).reduce(
      (sum, sections) => sum + Object.values(sections).reduce((a, b) => a + b, 0),
      0,
    )
    expect(totale).toBe(231)
  })
})

describe('requisiti d’ammissione (esatti dal documento)', () => {
  it('ore minime, mensilità, decorrenza ed età per ogni grado', () => {
    for (const grade of EXAM_GRADES) {
      const expected = EXPECTED_REQUIREMENTS[grade.id]
      expect(grade.requirement.minHours, grade.id).toBe(expected.hours)
      expect(grade.requirement.minMonths, grade.id).toBe(expected.months)
      expect(grade.requirement.fromGrade, grade.id).toBe(expected.from)
      if (expected.age) expect(grade.requirement.minAge, grade.id).toBe(expected.age)
      else expect(grade.requirement.minAge, grade.id).toBeUndefined()
    }
  })

  it('solo il 6° kyū decorre dall’iscrizione; gli altri dal grado precedente', () => {
    const fromIscrizione = EXAM_GRADES.filter((g) => g.requirement.fromGrade === null)
    expect(fromIscrizione.map((g) => g.id)).toEqual(['6kyu'])
  })

  it('il testo requisiti riporta ore e mensilità', () => {
    for (const grade of EXAM_GRADES) {
      expect(grade.requirement.text).toContain(`Minimo ${grade.requirement.minHours} ore`)
      if (grade.requirement.minMonths) expect(grade.requirement.text).toContain(`${grade.requirement.minMonths} mesi`)
    }
    expect(EXAM_GRADES.find((g) => g.id === 'shodan')!.requirement.text).toContain('15 anni')
  })
})

describe('voci rappresentative per grado (campioni di fedeltà)', () => {
  it('6° kyū: ukemi con mae/ushiro e tachiwaza katatetori aihanmi → ikkyō', () => {
    const grade = EXAM_GRADES.find((g) => g.id === '6kyu')!
    const prep = grade.sections.find((s) => s.id === 'preparatori')!.preparatori!
    expect(prep.find((p) => p.name === 'ukemi')?.description).toContain('mae ukemi')
    expect(prep.find((p) => p.name === 'rei')?.notes).toEqual([
      'onegaishimasu (saluto iniziale)',
      'dōmo arigatō gozaimashita (saluto finale)',
    ])
    expect(hasCombo('6kyu', 'tachiwaza', 'katatetori aihanmi', 'ikkyō (omote e ura)')).toBe(true)
    expect(hasCombo('6kyu', 'tachiwaza', 'katatetori aihanmi', 'uchikaitensankyō (omote e ura)')).toBe(true)
  })

  it('5° kyū: shikkō e gyaku ukemi preparatori; suwariwaza ryōtetori kokyū-hō', () => {
    expect(hasCombo('5kyu', 'suwariwaza', 'ryōtetori', 'kokyū-hō')).toBe(true)
    expect(hasCombo('5kyu', 'tachiwaza', 'katatori', 'ikkyō (omote e ura)')).toBe(true)
    const prep = EXAM_GRADES.find((g) => g.id === '5kyu')!.sections.find((s) => s.id === 'preparatori')!.preparatori!
    expect(prep.map((p) => p.name)).toEqual(['shihō giri', 'gyaku ukemi', 'shikkō', 'ashisabaki'])
  })

  it('4° kyū: happō giri, katateryōtetori (katate morotedori) → kokyūnage', () => {
    expect(hasCombo('4kyu', 'tachiwaza', 'katateryōtetori (katate morotedori)', 'kokyūnage')).toBe(true)
    expect(hasCombo('4kyu', 'suwariwaza', 'katatori', 'ikkyō (omote e ura)')).toBe(true)
  })

  it('3° kyū: ushirowaza ryōtetori → shihōnage e iriminage; hitori keiko preparatore', () => {
    expect(hasCombo('3kyu', 'ushirowaza', 'ryōtetori', 'shihōnage (omote e ura)')).toBe(true)
    expect(hasCombo('3kyu', 'ushirowaza', 'ryōtetori', 'iriminage')).toBe(true)
    expect(hasCombo('3kyu', 'tachiwaza', 'katateryōtetori', 'iriminage (jōdan e gedan)')).toBe(true)
  })

  it('2° kyū: tenchinage (irimi e tenkan), hanmihantachiwaza e munetori', () => {
    expect(hasCombo('2kyu', 'tachiwaza', 'ryōkatatori', 'tenchinage (irimi e tenkan)')).toBe(true)
    expect(hasCombo('2kyu', 'hanmihantachiwaza', 'katatetori aihanmi', 'kotegaeshi')).toBe(true)
    expect(hasCombo('2kyu', 'suwariwaza', 'shōmenuchi', 'gokyō')).toBe(true)
  })

  it('1° kyū: kubishime ed eritori in ushirowaza; shōmenuchi jiyūwaza in suwariwaza', () => {
    expect(hasCombo('1kyu', 'ushirowaza', 'katatetori kubishime', 'hijikime osae (omote e ura)')).toBe(true)
    expect(hasCombo('1kyu', 'ushirowaza', 'ushiro eritori', 'ikkyō (omote e ura)')).toBe(true)
    expect(hasCombo('1kyu', 'suwariwaza', 'shōmenuchi', 'jiyūwaza')).toBe(true)
    expect(hasCombo('1kyu', 'suwariwaza', 'ryōtetori kokyū-hō', 'variazioni')).toBe(true)
  })

  it('Shodan: prese richieste, Aikiken e Aikijō completi', () => {
    const grade = EXAM_GRADES.find((g) => g.id === 'shodan')!
    const aikido = grade.sections.find((s) => s.id === 'aikido')!
    expect(aikido.intro).toContain('Tutte le tecniche di base studiate per gli esami kyū')
    expect(aikido.list).toEqual([
      'tachiwaza', 'ushirowaza', 'hanmihantachiwaza', 'suwariwaza', 'tsuki tantōdori jiyūwaza',
    ])
    expect(grade.sections.find((s) => s.id === 'aikiken')!.list).toEqual([
      'basi nell’uso del bokken', 'shihō giri con bokken',
    ])
    expect(grade.sections.find((s) => s.id === 'aikijo')!.list).toEqual([
      'basi nell’uso del jō', 'movimento n° 1 da soli e ai-awase',
    ])
    expect(grade.note).toContain('Commissione Esaminatrice')
  })
})

describe('normalizzazioni dei refusi (solo quelli ammessi)', () => {
  const dump = JSON.stringify(EXAM_GRADES)
  const vietati = ['shihōōnage', 'kataterori', 'karatori', 'ryotetori', 'jujigaraminage', 'eura', 'ō(omote', 'chúdantsuki']

  it.each(vietati)('nessuna stringa «%s» sopravvive nel dataset', (token) => {
    expect(dump).not.toContain(token)
  })

  it('nessun attacco ha spazi o accenti inconsistenti per lo stesso nome', () => {
    const attacks = new Set<string>()
    for (const grade of EXAM_GRADES) {
      for (const section of grade.sections) {
        for (const combo of section.combinations ?? []) attacks.add(combo.attack)
      }
    }
    const normalized = new Map<string, string[]>()
    for (const attack of attacks) {
      const key = attack.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '')
      if (!normalized.has(key)) normalized.set(key, [])
      normalized.get(key)!.push(attack)
    }
    for (const [key, variants] of normalized) {
      expect(variants, `varianti incoerenti per ${key}`).toHaveLength(1)
    }
  })

  it('nessuna riga attacco-tecnica duplicata all’interno della stessa sezione', () => {
    for (const grade of EXAM_GRADES) {
      for (const section of grade.sections) {
        const rows = (section.combinations ?? []).map((c) => `${c.attack}→${c.technique}`)
        expect(new Set(rows).size, `${grade.id}.${section.id} righe duplicate`).toBe(rows.length)
      }
    }
  })
})

describe('ashisabaki: i 14 movimenti dei piedi (pagina 32 del documento)', () => {
  it('copre i 14 movimenti con la numerazione originale (2° e 3° sdoppiati a/b: 16 righe)', () => {
    const items = ashisabakiItems()
    // Il documento intitola «i 14 movimenti» ma elenca 16 righe: i movimenti 2
    // e 3 hanno varianti a/b. La fedeltà è sulle righe; la numerazione di base
    // copre esattamente 1..14.
    expect(items).toHaveLength(16)
    expect(items.map((item) => item.n)).toEqual([
      '1', '2a', '2b', '3a', '3b', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14',
    ])
    const baseNumbers = new Set(items.map((item) => item.n.replace(/[a-z]+$/, '')))
    expect([...baseNumbers].sort((a, b) => Number(a) - Number(b))).toEqual([
      '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14',
    ])
    expect(ASHISABAKI_TITLE).toBe('Ashisabaki: i 14 movimenti dei piedi')
  })

  it('mantiene i raggruppamenti: 5 righe su una linea, 4 su due linee, 7 nel blocco finale senza titolo', () => {
    expect(ASHISABAKI_GROUPS.map((g) => g.items.length)).toEqual([5, 4, 7])
    expect(ASHISABAKI_GROUPS[0].title).toBe('Movimenti su una linea')
    expect(ASHISABAKI_GROUPS[1].title).toBe('Movimenti su due linee')
    // Il blocco 8-14 nel PDF segue una linea separatrice senza intestazione:
    // nessun titolo inventato.
    expect(ASHISABAKI_GROUPS[2].title).toBe('')
    expect(ASHISABAKI_GROUPS[2].items.map((i) => i.n)).toEqual(['8', '9', '10', '11', '12', '13', '14'])
  })

  it('voci verbatim (campioni)', () => {
    const byN = Object.fromEntries(ashisabakiItems().map((item) => [item.n, item]))
    expect(byN['1'].name).toBe('okuri ashi')
    expect(byN['2b'].name).toBe('okuri ashi + tsugi ashi')
    expect(byN['3a'].name).toBe('grande tsugi ashi')
    expect(byN['7'].name).toBe('okuri ashi + grande tsugi ashi')
    expect(byN['8'].name).toBe('cambio guardia con variazioni')
    expect(byN['9'].name).toBe('orologio: 6 spostamenti da un punto centrale')
    expect(byN['9'].note).toBe('comprende ushiro tenkan con variazioni')
    expect(byN['11'].name).toBe('ayumi ashi')
    expect(byN['13'].name).toBe('shikkō e ushiro shikkō')
    expect(byN['14'].name).toBe('hanmi hantachi kaiten e tenkan')
  })

  it('l’introduzione del documento è conservata', () => {
    expect(ASHISABAKI_INTRO).toContain('Acquisire un buon tai sabaki')
    expect(ASHISABAKI_INTRO).toContain('modo spontaneo')
    expect(ASHISABAKI_INTRO).toContain('Responsabile di dōjō')
  })

  it('il rimando cartaceo «pag 32» è stato sostituito ovunque da un riferimento interno coerente', () => {
    const dump = JSON.stringify(EXAM_GRADES) + JSON.stringify(ASHISABAKI_GROUPS) + ASHISABAKI_INTRO + ASHISABAKI_TITLE
    expect(dump).not.toContain('pag 32')
    const shodan = EXAM_GRADES.find((g) => g.id === 'shodan')!
    const prep = shodan.sections.find((sec) => sec.id === 'preparatori')!.preparatori!
    expect(prep.find((item) => item.name === 'ashisabaki')?.description).toContain('riquadro dedicato')
  })
})
