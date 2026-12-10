import { useMemo, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CircleAlert, ScrollText } from 'lucide-react'
import { queryKeys } from '../../store/keys'
import * as repo from '../../store/repository'
import type { Belt } from '../../model/types'
import {
  ASHISABAKI_GROUPS,
  ASHISABAKI_INTRO,
  ASHISABAKI_TITLE,
  EXAM_GRADES,
  EXAM_SOURCE_ATTRIBUTION,
  type ExamCombination,
  type ExamGrade,
  type ExamSection,
} from '../../exam/exam.data'
import { examGrade, isExamGradeId, summarizeRequirement } from '../../exam/programma'
import { useProfile } from '../../state/ProfileContext'
import { RadioChips } from '../../components/ui/RadioChips'
import { PageHeader } from '../../components/ui/StateBlocks'
import { useDocumentTitle } from '../../lib/useDocumentTitle'

const SECTION_ORDER = [
  'preparatori',
  'tachiwaza',
  'suwariwaza',
  'ushirowaza',
  'hanmihantachiwaza',
  'aikido',
  'aikiken',
  'aikijo',
] as const

/** Raggruppa le righe consecutive con lo stesso attacco (fedele all'ordine PDF). */
function groupByAttack(rows: ExamCombination[]): Array<{ attack: string; techniques: string[] }> {
  const groups: Array<{ attack: string; techniques: string[] }> = []
  for (const row of rows) {
    const last = groups[groups.length - 1]
    if (last && last.attack === row.attack) last.techniques.push(row.technique)
    else groups.push({ attack: row.attack, techniques: [row.technique] })
  }
  return groups
}

function SectionBlock({ section }: { section: ExamSection }) {
  const groups = useMemo(
    () => (section.combinations ? groupByAttack(section.combinations) : []),
    [section.combinations],
  )
  const anchor = `sec-${section.id}`
  return (
    <section className="exam-section" aria-labelledby={anchor}>
      <h3 id={anchor}>{section.title}</h3>
      {section.intro ? <p className="exam-intro">{section.intro}</p> : null}
      {section.preparatori ? (
        <ul className="exam-prep-list">
          {section.preparatori.map((prep) => (
            <li key={prep.name} className="exam-prep-item">
              <span className="exam-prep-name">{prep.name}</span>
              {prep.description ? <span className="exam-prep-desc">{prep.description}</span> : null}
              {prep.notes ? (
                <span className="exam-prep-notes">{prep.notes.join(' · ')}</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {groups.length > 0 ? (
        <ul className="exam-combo-list">
          {groups.map((group) => (
            <li key={group.attack} className="exam-attack-group">
              <p className="exam-attack">{group.attack}</p>
              <ul>
                {group.techniques.map((technique) => (
                  <li key={technique}>{technique}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : null}
      {section.list ? (
        <ul className="exam-plain-list">
          {section.list.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

/** Riquadro ashisabaki (pag. 32 del documento): 14 movimenti con numerazione e
 *  raggruppamenti originali; è autosufficiente, senza rimandi a pagine cartacee. */
function AshisabakiBox() {
  const headingId = 'ashisabaki-title'
  return (
    <section className="ashisabaki-box" aria-labelledby={headingId}>
      <h3 id={headingId}>{ASHISABAKI_TITLE}</h3>
      <p className="exam-intro">{ASHISABAKI_INTRO}</p>
      {ASHISABAKI_GROUPS.map((group, groupIndex) => (
        <div key={`${group.title || 'group'}-${groupIndex}`} className="ashisabaki-group">
          {group.title ? <p className="ashisabaki-group-title">{group.title}</p> : <hr className="ashisabaki-sep" />}
          <ol className="ashisabaki-list">
            {group.items.map((item) => (
              <li key={item.n} className="ashisabaki-item">
                <span className="ashisabaki-n">{item.n}</span>
                <span className="ashisabaki-name">
                  {item.name}
                  {item.note ? <span className="ashisabaki-note"> ({item.note})</span> : null}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  )
}

function GradeCard({ grade }: { grade: ExamGrade }) {
  const summary = summarizeRequirement(grade)
  const ordered = [...grade.sections].sort(
    (a, b) => SECTION_ORDER.indexOf(a.id) - SECTION_ORDER.indexOf(b.id),
  )
  return (
    <article className="panel exam-grade-card" aria-labelledby="exam-grade-title">
      <header className="exam-grade-head">
        <h2 id="exam-grade-title">{grade.label}</h2>
        <ul className="exam-req-badges" aria-label="Requisiti minimi d’ammissione">
          <li>{summary.hours}</li>
          {summary.months ? <li>{summary.months}</li> : null}
          {summary.age ? <li>{summary.age}</li> : null}
        </ul>
      </header>
      {ordered.map((section) => (
        <SectionBlock key={section.id} section={section} />
      ))}
      {grade.id === 'shodan' ? <AshisabakiBox /> : null}
      {grade.note ? (
        <p className="exam-note">
          <ScrollText size={15} aria-hidden="true" /> {grade.note}
        </p>
      ) : null}
    </article>
  )
}

export default function ProgrammaPage() {
  const { gradeId } = useParams()
  const navigate = useNavigate()
  const { profile } = useProfile()

  const beltsQuery = useQuery({
    queryKey: queryKeys.belts,
    queryFn: () => repo.getBelts(),
    staleTime: Infinity,
  })
  const belts: Belt[] = Array.isArray(beltsQuery.data) ? beltsQuery.data : []

  const selected: ExamGrade | undefined =
    gradeId && isExamGradeId(gradeId) ? examGrade(gradeId) : undefined

  useDocumentTitle(
    selected ? `Programma ${selected.label} · Aikidō no Michi` : 'Programma d’esame · Aikidō no Michi',
  )

  function handleSelect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  const currentBeltName = belts.find((belt) => belt.id === profile?.belt_level)?.name

  return (
    <section className="view">
      <PageHeader
        title="Programma d’esame"
        subtitle="Il programma ufficiale Aikikai d’Italia, dal 6° kyū allo Shodan: requisiti, esercizi preparatori e combinazioni attacco-tecnica, grado per grado."
      />

      <p className="exam-attribution">{EXAM_SOURCE_ATTRIBUTION}</p>
      <p className="exam-disclaimer" role="note">
        <CircleAlert size={15} aria-hidden="true" /> I tempi minimi e le ore registrate nel diario
        (autodichiarate, non certificate) non garantiscono l’ammissione all’esame: decide il
        Responsabile di dōjō quando la pratica è matura.
      </p>

      <form onSubmit={handleSelect} className="filter-bar">
        <RadioChips
          name="exam-grade"
          legend="Grado d’esame"
          value={selected?.id ?? EXAM_GRADES[0].id}
          options={EXAM_GRADES.map((grade) => ({ value: grade.id, label: grade.label }))}
          onChange={(value) => navigate(`/app/programma/${value}`, { replace: false })}
        />
      </form>

      {currentBeltName ? (
        <p className="exam-context">Il tuo profilo è impostato su <strong>{currentBeltName}</strong>; i programmi mostrati sono quelli del documento d’esame, qualunque sia il tuo grado.</p>
      ) : null}

      {selected ? (
        <GradeCard grade={selected} />
      ) : (
        <>
          <p className="exam-overview-lead">
            Panoramica dei sette gradi incorporati. Apri un grado dal selettore per l’elenco completo
            delle voci.
          </p>
          <ul className="exam-overview-grid">
            {EXAM_GRADES.map((grade) => {
              const summary = summarizeRequirement(grade)
              const rows = grade.sections.reduce(
                (sum, section) =>
                  sum +
                  (section.preparatori?.length ?? 0) +
                  (section.combinations?.length ?? 0) +
                  (section.list?.length ?? 0),
                0,
              )
              return (
                <li key={grade.id}>
                  <Link to={`/app/programma/${grade.id}`} className="exam-overview-card">
                    <h3>{grade.label}</h3>
                    <p>{summary.hours}</p>
                    <p>{summary.months}</p>
                    {summary.age ? <p>{summary.age}</p> : null}
                    <p className="exam-row-count">
                      {rows} {rows === 1 ? 'voce' : 'voci'} nel programma
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}

      <p className="exam-crosslink">
        Le schede Tecniche, il Glossario e i Quiz di quest’app sono <strong>contenuti di studio e
        ripasso complementari</strong>: non sostituiscono né simulano il programma ufficiale
        d’esame.
      </p>
    </section>
  )
}
