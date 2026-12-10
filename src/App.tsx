import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ProfileProvider } from './state/ProfileContext'
import { RequireProfile } from './state/RequireProfile'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { Loader } from './components/ui/StateBlocks'
import LandingPage from './pages/LandingPage'

// Code-splitting route-based: la landing pubblica resta nel bundle iniziale,
// tutto il resto (onboarding e area /app) viene caricato on demand.
const AppShell = lazy(() =>
  import('./components/layout/AppShell').then((m) => ({ default: m.AppShell })),
)
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const DashboardPage = lazy(() => import('./pages/app/DashboardPage'))
const TechniquesPage = lazy(() => import('./pages/app/TechniquesPage'))
const TechniqueDetailPage = lazy(() => import('./pages/app/TechniqueDetailPage'))
const GlossaryPage = lazy(() => import('./pages/app/GlossaryPage'))
const JournalPage = lazy(() => import('./pages/app/JournalPage'))
const QuizListPage = lazy(() => import('./pages/app/QuizListPage'))
const ProgrammaPage = lazy(() => import('./pages/app/ProgrammaPage'))
const QuizPlayPage = lazy(() => import('./pages/app/QuizPlayPage'))
const ProfilePage = lazy(() => import('./pages/app/ProfilePage'))

function FullPageFallback() {
  return (
    <main className="center-screen">
      <Loader label="Caricamento della pagina…" />
    </main>
  )
}

function protectedShell(children: ReactNode) {
  return <RequireProfile>{children}</RequireProfile>
}

export default function App() {
  return (
    <ProfileProvider>
      <ScrollToTop />
      <Suspense fallback={<FullPageFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          {/* Route legacy della versione full-stack: l'autenticazione non esiste
              più, chi arriva da link vecchi va all'onboarding locale. */}
          <Route path="/accesso" element={<Navigate to="/onboarding" replace />} />
          <Route path="/registrati" element={<Navigate to="/onboarding" replace />} />
          <Route path="/app" element={protectedShell(<AppShell />)}>
            <Route index element={<DashboardPage />} />
            <Route path="tecniche" element={<TechniquesPage />} />
            <Route path="tecniche/:id" element={<TechniqueDetailPage />} />
            <Route path="glossario" element={<GlossaryPage />} />
            <Route path="diario" element={<JournalPage />} />
            <Route path="quiz" element={<QuizListPage />} />
            <Route path="quiz/:id" element={<QuizPlayPage />} />
            <Route path="programma" element={<ProgrammaPage />} />
            <Route path="programma/:gradeId" element={<ProgrammaPage />} />
            <Route path="profilo" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ProfileProvider>
  )
}
