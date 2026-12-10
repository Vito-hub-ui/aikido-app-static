import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useProfile } from './ProfileContext'
import { Loader } from '../components/ui/StateBlocks'

/** Guardia delle route /app: l'unico "cancello" è la presenza del profilo
 *  locale. Niente sessioni, niente token, niente redirect verso login. */
export function RequireProfile({ children }: { children: ReactNode }) {
  const { profile, ready } = useProfile()
  const location = useLocation()

  if (!ready) {
    return (
      <main className="center-screen">
        <Loader label="Preparo il tuo dojo…" />
      </main>
    )
  }

  if (!profile) {
    return <Navigate to="/onboarding" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}
