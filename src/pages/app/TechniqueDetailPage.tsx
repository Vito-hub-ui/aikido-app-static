import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Lightbulb } from 'lucide-react'
import { queryKeys } from '../../store/keys'
import * as repo from '../../store/repository'
import { categoryLabel } from '../../lib/format'
import { ErrorPanel, Loader } from '../../components/ui/StateBlocks'
import { useDocumentTitle } from '../../lib/useDocumentTitle'

export default function TechniqueDetailPage() {
  const { id = '' } = useParams()
  const detailQuery = useQuery({
    queryKey: queryKeys.technique(id),
    queryFn: () => repo.getTechnique(id),
    enabled: id !== '',
  })
  const technique = detailQuery.data
  useDocumentTitle(technique?.name ? `${technique.name} · Tecniche · Aikidō no Michi` : 'Tecnica · Aikidō no Michi')

  const beltsQuery = useQuery({
    queryKey: queryKeys.belts,
    queryFn: () => repo.getBelts(),
    staleTime: Infinity,
  })
  const belts = Array.isArray(beltsQuery.data) ? beltsQuery.data : []

  return (
    <section className="view view-narrow">
      <Link to="/app/tecniche" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        Tutte le tecniche
      </Link>

      {detailQuery.isPending ? <Loader label="Srotoliamo la pergamena…" /> : null}
      {detailQuery.isError ? (
        <ErrorPanel error={detailQuery.error} retry={detailQuery.refetch} />
      ) : null}

      {technique ? (
        <article className="tech-detail watermark-lg" data-kanji={technique.kanji ?? '技'}>
          <header className="tech-detail-head">
            <span className="badge badge-cat">{categoryLabel(technique.category)}</span>
            <h1>{technique.name}</h1>
            {technique.kanji ? (
              <p className="tech-kanji" lang="ja">
                {technique.kanji}
              </p>
            ) : null}
            {technique.subtitle ? <p className="tech-sub">{technique.subtitle}</p> : null}
            {Array.isArray(technique.belt_levels) && technique.belt_levels.length > 0 ? (
              <ul className="belt-tags" aria-label="Gradi indicativi di studio (associazione complementare, non da programma ufficiale)">
                {technique.belt_levels.map((level) => (
                  <li key={level} className="belt-tag">
                    {belts.find((b) => b.id === level)?.name ?? level}
                  </li>
                ))}
              </ul>
            ) : null}
          </header>

          {technique.description ? <p className="tech-description">{technique.description}</p> : null}

          {Array.isArray(technique.steps) && technique.steps.length > 0 ? (
            <section aria-labelledby="steps-title" className="tech-section">
              <h2 id="steps-title">Esecuzione</h2>
              <ol className="step-list">
                {technique.steps.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </section>
          ) : null}

          <p className="complementary-tag" role="note">
            Scheda complementare di studio: non è una voce del programma ufficiale d’esame
            (fonte: <Link to="/app/programma" className="link-accent">Aikikai d’Italia — Programma di Esami</Link>).
          </p>

          {technique.tip ? (
            <aside className="tip-box">
              <span className="tip-icon" aria-hidden="true">
                <Lightbulb size={17} />
              </span>
              <div>
                <h2 className="tip-title">Consiglio del dojo</h2>
                <p>{technique.tip}</p>
              </div>
            </aside>
          ) : null}
        </article>
      ) : null}
    </section>
  )
}
