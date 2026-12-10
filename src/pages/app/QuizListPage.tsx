import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, GraduationCap } from 'lucide-react'
import { useDocumentTitle } from '../../lib/useDocumentTitle'
import { ErrorPanel, Loader, plural } from '../../components/ui/StateBlocks'
import * as repo from '../../store/repository'

export default function QuizListPage() {
  useDocumentTitle('Quiz · Aikidò no Michi')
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
        (6° ky² Shodan), compilato da Hiroshi Tada Sensei. Coprono tecniche e termini
        per tutti i gradi, inclusi quelli precedenti al tuo livello attuale. In un'app statica
        le domande risiedono nel bundle del browser: correzione e spiegazioni sono calcolate qui,
        localmente, e sono ispezionabili da chiunque legga il codice. I tentativi restano salvati
        in questo browser. Per il programma ufficiale consulta
        <Link to="/app/programma" className="link-accent">Programma d'esame</Link>.
      </p>
    </section>
  )
}
