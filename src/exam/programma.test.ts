import { describe, expect, it } from 'vitest'
import { examGrade, gradeContentCounts, isExamGradeId, nextExamGrade, summarizeRequirement, totalRows } from './programma'
import { EXAM_GRADES } from './exam.data'

describe('helper programma', () => {
  it('examGrade e isExamGradeId riconosce solo i 7 gradi', () => {
    expect(examGrade('3kyu')?.label).toBe('3° kyū')
    expect(examGrade('nidan')).toBeUndefined()
    expect(isExamGradeId('shodan')).toBe(true)
    expect(isExamGradeId('9dan')).toBe(false)
  })

  it('nextExamGrade scorre la progressione e si ferma a Shodan', () => {
    expect(nextExamGrade('6kyu')?.id).toBe('5kyu')
    expect(nextExamGrade('2kyu')?.id).toBe('1kyu')
    expect(nextExamGrade('1kyu')?.id).toBe('shodan')
    expect(nextExamGrade('shodan')).toBeUndefined()
    expect(nextExamGrade(undefined)?.id).toBe('6kyu')
    expect(nextExamGrade('grado-strapazzato')?.id).toBe('6kyu')
  })

  it('summarizeRequirement formatta requisiti in italiano', () => {
    const sesto = summarizeRequirement(EXAM_GRADES[0])
    expect(sesto.hours).toBe('minimo 20 ore di allenamento')
    expect(sesto.months).toContain('2 mesi dall’iscrizione')
    expect(sesto.age).toBeNull()
    const shodan = summarizeRequirement(EXAM_GRADES[6])
    expect(shodan.hours).toContain('200')
    expect(shodan.months).toContain('12 mesi dal conseguimento del 1° kyū')
    expect(shodan.age).toBe('età minima 15 anni')
  })

  it('conteggi di sezione sommano a 231 righe su sette gradi', () => {
    const counts = Object.fromEntries(EXAM_GRADES.map((g) => [g.id, gradeContentCounts(g)]))
    expect(counts['2kyu']).toEqual({ preparatori: 1, tachiwaza: 36, ushirowaza: 9, hanmihantachiwaza: 3, suwariwaza: 8 })
    const totale = EXAM_GRADES.reduce((sum, g) => sum + totalRows(g), 0)
    expect(totale).toBe(231)
  })
})
