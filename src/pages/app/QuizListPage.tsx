import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, GraduationCap } from 'lucide-react'
import { useDocumentTitle } from '../../lib/useDocumentTitle'
import { ErrorPanel, Loader, PageHeader } from '../../components/ui/StateBlocks'
import { plural } from '../../lib/format'
import { queryKeys } from '../../store/keys'
import * as repo from '../../store/repository'

export default function QuizListPage() {
  useDocumentTitle('Quiz · Aikidō no Michi')
  const quizzesQuery = useQuery({
    queryKey: queryKeys.quizzes,
    queryFn: () => repo.listQuizzes(),
  })
  const quizzes = Array.isArray(quizzesQuery.data) ? quizzesQuery.data : []

  return (
    <section className="view">
      <PageHeader
        title="Quiz"
        subtitle="Metti alla prova lo studio: le risposte si scoprono solo dopo l'invio, come un esame di grado."
      />

      <p className="quiz-transparency-note" role="note">
        Quiz di studio e ripasso: domande basate sul Programma d'Esame Aikikai d'Italia
        (dal 6° kyū allo Shodan), compilato da Hiroshi Tada Sensei. Coprono tecniche e termini
        per tutti i gradi, inclusi quelli precedenti al tuo livello attuale. In un'app statica
        le domande risiedono nel bundle del browser: correzione e spiegazioni sono calcolate qui,
        localmente, e sono ispezionabili da chiunque legga il codice. I tentativi restano salvati
        in questo browser. Per il programma ufficiale consulta{' '}
        <Link to="/app/programma" className="link-accent">Programma d'esame</Link>.
      </p>

      {quizzesQuery.isPending ? <Loader label="Prepariamo le domande…" /> : null}
      {quizzesQuery.isError ? (
        <ErrorPanel error={quizzesQuery.error} retry={quizzesQuery.refetch} />
      ) : null}

      {quizzes.length > 0 ? (
        <ul className="quiz-list">
          {quizzes.map((quiz) => (
            <li key={quiz.id}>
              <Link to={`/app/quiz/${quiz.id}`} className="quiz-card">
                <span className="quiz-icon" aria-hidden="true">
                  <GraduationCap size={20} />
                </span>
                <span className="quiz-info">
                  <span className="quiz-title">{quiz.title}</span>
                  {quiz.description ? <span className="quiz-desc">{quiz.description}</span> : null}
                  <span className="quiz-meta">
                    {quiz.level ? <span className="badge badge-cat">{quiz.level}</span> : null}
                    {typeof quiz.question_count === 'number'
                      ? `${quiz.question_count} ${plural(quiz.question_count, 'domanda', 'domande')}`
                      : 'a risposta multipla'}
                    {typeof quiz.attempts === 'number' && quiz.attempts > 0 ? (
                      <span className="quiz-record">
                        {'· '}
                        {plural(quiz.attempts, 'tentativo', 'tentativi')}
                        {typeof quiz.best_score === 'number' ? ` · record ${quiz.best_score}%` : ''}
                      </span>
                    ) : null}
                  </span>
                </span>
                <ChevronRight size={18} aria-hidden="true" className="quiz-arrow" />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
