// Utility pure sui dati d'esame: nessun I/O, nessuna fetch. Usate da pagina
// Programma, dashboard e test d'integrità.

import { EXAM_GRADES, type ExamGrade, type ExamGradeId } from './exam.data'

export function examGrade(gradeId: string | undefined | null): ExamGrade | undefined {
  if (!gradeId) return undefined
  return EXAM_GRADES.find((grade) => grade.id === gradeId)
}

export function isExamGradeId(value: string): value is ExamGradeId {
  return EXAM_GRADES.some((grade) => grade.id === value)
}

/** Grado d'esame successivo a una cintura del profilo; shodan non ne ha (in
 *  ambito: i dan superiori sono fuori dal programma incorporato). */
export function nextExamGrade(currentBelt: string | undefined | null): ExamGrade | undefined {
  if (!currentBelt) return EXAM_GRADES[0]
  const index = EXAM_GRADES.findIndex((grade) => grade.id === currentBelt)
  if (index < 0) return EXAM_GRADES[0]
  return EXAM_GRADES[index + 1]
}

export interface RequirementSummary {
  hours: string
  months: string
  age: string | null
}

export function summarizeRequirement(grade: ExamGrade): RequirementSummary {
  const { minHours, minMonths, fromGrade, minAge } = grade.requirement
  const from = fromGrade
    ? `dal conseguimento del ${EXAM_GRADES.find((g) => g.id === fromGrade)?.label ?? fromGrade}`
    : 'dall’iscrizione'
  return {
    hours: `minimo ${minHours} ore di allenamento`,
    months: minMonths === null ? 'nessun tempo minimo' : `minimo ${minMonths} mesi ${from}`,
    age: minAge ? `età minima ${minAge} anni` : null,
  }
}

/** Conteggio ufficiale delle voci per grado/ sezione: contract dei test. */
export function gradeContentCounts(grade: ExamGrade): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const section of grade.sections) {
    counts[section.id] =
      (section.preparatori?.length ?? 0) +
      (section.combinations?.length ?? 0) +
      (section.list?.length ?? 0)
  }
  return counts
}

export function totalRows(grade: ExamGrade): number {
  return Object.values(gradeContentCounts(grade)).reduce((sum, n) => sum + n, 0)
}
