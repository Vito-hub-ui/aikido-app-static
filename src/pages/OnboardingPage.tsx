import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useProfile } from '../state/ProfileContext'
import { BrandLockup } from '../components/ui/Brand'
import { TextField } from '../components/ui/TextField'
import { RadioChips } from '../components/ui/RadioChips'
import { Alert } from '../components/ui/Alert'
import { describeError, firstFieldMessages, AppError } from '../lib/errors'
import { LIMITS } from '../model/types'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { resolveBelts } from '../lib/belts'

/**
 * Onboarding al posto di login/registrazione: qui non esiste autenticazione.
 * Si scelgono solo nome e cintura; tutto resta in questo browser.
 */
export default function OnboardingPage() {
  useDocumentTitle('Inizia · Aikidō no Michi')
  const { profile, ready, storageAvailable, saveProfile } = useProfile()
  const navigate = useNavigate()

  const belts = resolveBelts()
  const [name, setName] = useState('')
  const [belt, setBelt] = useState(belts[0]?.id ?? '6kyu')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!ready) return null
  if (profile) return <Navigate to="/app" replace />

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError('')
    const trimmed = name.trim()
    const next: Record<string, string> = {}
    if (trimmed.length < LIMITS.profileNameMin || trimmed.length > LIMITS.profileNameMax) {
      next.name = `Inserisci un nome tra ${LIMITS.profileNameMin} e ${LIMITS.profileNameMax} caratteri.`
    }
    if (!belt) next.belt = 'Seleziona il tuo grado.'
    setErrors(next)
    if (Object.keys(next).length > 0) {
      setFormError('Controlla i campi evidenziati.')
      return
    }
    setBusy(true)
    try {
      await saveProfile({ name: trimmed, belt_level: belt })
      navigate('/app')
    } catch (error) {
      if (error instanceof AppError) {
        setErrors(firstFieldMessages(error.fields))
        setFormError(error.message)
      } else {
        setFormError(describeError(error))
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <main className="auth-card">
        <Link to="/" className="brand auth-brand" aria-label="Aikidō no Michi, torna alla presentazione">
          <BrandLockup markSize={34} />
        </Link>
        <h1>Il tuo dojo, in questo browser</h1>
        <p className="auth-sub">
          Scegli come chiamarti e da quale grado parti: nessun account, nessuna email, nessuna
          password. I dati restano salvati solo nel browser che stai usando e non sono sincronizzati
          con altri dispositivi.
        </p>

        {!storageAvailable ? (
          <Alert tone="info">
            Lo spazio di archiviazione di questo browser non è disponibile (navigatione privata o
            blocchi attivi): potrai navigare il catalogo, ma il profilo non resterà salvato.
          </Alert>
        ) : null}
        {formError ? <Alert>{formError}</Alert> : null}

        <form onSubmit={handleSubmit} noValidate>
          <TextField
            id="profile-name"
            label="Come ti chiami?"
            autoComplete="name"
            maxLength={LIMITS.profileNameMax}
            placeholder="es. Kaoru"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            required
          />
          <RadioChips
            name="profile-belt"
            legend="Grado attuale"
            value={belt}
            options={belts.map((b) => ({ value: b.id, label: `${b.name} · ${b.color}` }))}
            onChange={setBelt}
            error={errors.belt}
          />
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Ti preparo il tatami…' : 'Entra nel dojo'}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>

      </main>
    </div>
  )
}
