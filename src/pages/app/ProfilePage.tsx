import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Download, Eraser, FileInput, UserRoundPen, TriangleAlert } from 'lucide-react'
import { AppError, describeError, firstFieldMessages } from '../../lib/errors'
import { queryKeys } from '../../store/keys'
import * as repo from '../../store/repository'
import {
  downloadExport,
  parseImport,
  type ImportPreview,
  ImportError,
} from '../../store/exportImport'
import type { LocalData } from '../../model/types'
import { LIMITS } from '../../model/types'
import { useProfile } from '../../state/ProfileContext'
import { resolveBelts } from '../../lib/belts'
import { formatDate } from '../../lib/format'
import { RadioChips } from '../../components/ui/RadioChips'
import { TextField } from '../../components/ui/TextField'
import { Alert } from '../../components/ui/Alert'
import { PageHeader } from '../../components/ui/StateBlocks'
import { useDocumentTitle } from '../../lib/useDocumentTitle'

export default function ProfilePage() {
  useDocumentTitle('Profilo · Aikidō no Michi')
  const { profile } = useProfile()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const belts = resolveBelts()
  const fileRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(profile?.name ?? '')
  const [belt, setBelt] = useState(profile?.belt_level ?? belts[0]?.id ?? '6kyu')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')

  const [preview, setPreview] = useState<ImportPreview | null>(null)
  const [pendingDoc, setPendingDoc] = useState<LocalData | null>(null)
  const [importIssues, setImportIssues] = useState<string[]>([])
  const [importError, setImportError] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const health = repo.getStorageHealth()

  const profileMutation = useMutation({
    mutationFn: () => repo.saveProfile({ name: name.trim(), belt_level: belt }),
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.profile, saved)
      setName(saved.name)
      setBelt(saved.belt_level)
      setNotice('Profilo aggiornato: resta salvato in questo browser.')
      setFormError('')
      setErrors({})
    },
    onError: (error) => {
      if (error instanceof AppError) {
        setErrors(firstFieldMessages(error.fields))
        setFormError(error.message)
      } else {
        setFormError(describeError(error))
      }
    },
  })

  const importMutation = useMutation({
    mutationFn: (doc: LocalData) => repo.replaceDocument(doc),
    onSuccess: () => {
      void queryClient.invalidateQueries()
      setPreview(null)
      setPendingDoc(null)
      setNotice('Dati importati: diario, tentativi e profilo sostituiti dal file.')
      setImportError('')
      setImportIssues([])
    },
    onError: (error) => {
      setImportError(describeError(error))
      setPreview(null)
      setPendingDoc(null)
    },
  })

  const resetMutation = useMutation({
    mutationFn: () => repo.resetAll(),
    onSuccess: () => {
      void queryClient.invalidateQueries()
      navigate('/onboarding')
    },
    onError: (error) => setFormError(describeError(error)),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    const flat: Record<string, string> = {}
    if (trimmed.length < LIMITS.profileNameMin || trimmed.length > LIMITS.profileNameMax) {
      flat.name = `Inserisci un nome tra ${LIMITS.profileNameMin} e ${LIMITS.profileNameMax} caratteri.`
    }
    if (!belt) flat.belt = 'Seleziona il tuo grado.'
    setErrors(flat)
    if (Object.keys(flat).length > 0) {
      setFormError('Controlla i campi evidenziati.')
      return
    }
    setNotice('')
    setFormError('')
    profileMutation.mutate()
  }

  function handleExport() {
    try {
      const fileName = downloadExport()
      setNotice(`Export completato: controlla i download («${fileName}»).`)
      setFormError('')
    } catch {
      setFormError('Il browser ha bloccato il download. Riprova o consenti i download per questo sito.')
    }
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setNotice('')
    if (file.size > 4 * 1024 * 1024) {
      setImportError('Il file è troppo grande (limite 4 MB).')
      setImportIssues([])
      setPreview(null)
      setPendingDoc(null)
      return
    }
    let text = ''
    try {
      text = await file.text()
    } catch {
      setImportError('Impossibile leggere il file selezionato.')
      return
    }
    try {
      const parsed = parseImport(text)
      setPendingDoc(parsed.doc)
      setPreview(parsed.preview)
      setImportIssues([])
      setImportError('')
    } catch (error) {
      setPendingDoc(null)
      setPreview(null)
      if (error instanceof ImportError) {
        setImportError(error.message)
        const unique = [...new Set(error.issues.map((single) => `${single.path}: ${single.message}`))]
        setImportIssues(unique.slice(0, 8))
      } else {
        setImportError(describeError(error))
        setImportIssues([])
      }
    }
  }

  function discardImport() {
    setPendingDoc(null)
    setPreview(null)
    setImportIssues([])
    setImportError('')
  }

  return (
    <section className="view view-narrow">
      <PageHeader
        title="Profilo"
        subtitle="Nome e grado: sono le due informazioni che il dojo usa per accompagnare il tuo studio."
      />

      <div aria-live="polite">{notice ? <Alert tone="success">{notice}</Alert> : null}</div>
      {formError ? <Alert>{formError}</Alert> : null}

      <form className="panel" onSubmit={handleSubmit} noValidate aria-labelledby="profile-form-title">
        <h2 id="profile-form-title" className="panel-title">
          I tuoi dati
        </h2>

        <TextField
          id="profile-name"
          label="Nome"
          autoComplete="name"
          maxLength={LIMITS.profileNameMax}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          required
        />

        <RadioChips
          name="profile-belt"
          legend="Grado attuale"
          value={belt}
          options={belts.map((b) => ({ value: b.id, label: b.name }))}
          onChange={setBelt}
          error={errors.belt}
        />

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={profileMutation.isPending}>
            <UserRoundPen size={16} aria-hidden="true" />
            {profileMutation.isPending ? 'Salvataggio…' : 'Salva profilo'}
          </button>
        </div>
      </form>

      <section className="panel" aria-labelledby="data-panel-title">
        <h2 id="data-panel-title" className="panel-title">
          I tuoi dati, nel tuo browser
        </h2>
        <p className="panel-help">
          {profile?.created_at
            ? `Profilo creato il ${formatDate(profile.created_at)}. `
            : ''}
          Questa versione è interamente statica: profilo, diario e tentativi vivono solo
          nello storage di questo browser ({health.available ? 'disponibile' : 'non disponibile: le modifiche andranno perse alla chiusura'}
          {health.recoveredCorrupted ? ', recuperato da un archivio corrotto' : ''}). Nessuna
          sincronizzazione, nessun server. Per trasferire i dati usa l’export e poi l’import
          dove vuoi.
        </p>
        {!health.available ? (
          <Alert tone="info">
            Lo spazio di archiviazione non è disponibile (navigatione privata o blocchi attivi):
            l’app funziona, ma nulla resterà salvato.
          </Alert>
        ) : null}
        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={handleExport}>
            <Download size={16} aria-hidden="true" />
            Esporta JSON
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => fileRef.current?.click()}
            disabled={importMutation.isPending}
          >
            <FileInput size={16} aria-hidden="true" />
            Importa JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Seleziona un file di export JSON"
            onChange={handleFile}
            data-testid="import-file"
          />
        </div>

        {importError ? (
          <div className="import-issues" role="alert">
            <p className="import-error-title">
              <TriangleAlert size={15} aria-hidden="true" /> Importazione non riuscita
            </p>
            <p>{importError}</p>
            {importIssues.length > 0 ? (
              <ul>
                {importIssues.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {preview && pendingDoc ? (
          <div className="import-preview" role="group" aria-label="Anteprima importazione">
            <h3>Controlla prima di sostituire</h3>
            <p>
              Il file contiene: profilo <strong>{preview.name ?? '(assente)'}</strong>
              {preview.belt ? ` · grado ${preview.belt}` : ''}, diario con{' '}
              <strong>{preview.journalCount}</strong>{' '}
              {preview.journalCount === 1 ? 'voce' : 'voci'},{' '}
              <strong>{preview.attemptsCount}</strong>{' '}
              {preview.attemptsCount === 1 ? 'tentativo completato' : 'tentativi completati'}.
              {preview.exportedAt ? ` Export del ${formatDate(preview.exportedAt)}.` : ''}
            </p>
            <p className="field-hint">
              L’importazione sostituisce i dati attuali solo dopo la tua conferma. Finché non
              confermi, nel browser non è cambiato nulla.
            </p>
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => pendingDoc && importMutation.mutate(pendingDoc)}
                disabled={importMutation.isPending}
              >
                {importMutation.isPending ? 'Importo…' : 'Conferma e importa'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={discardImport}>
                Annulla
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="panel logout-panel" aria-labelledby="reset-panel-title">
        <div>
          <h2 id="reset-panel-title" className="panel-title">
            ZONA PERICOLOSA
          </h2>
          <p className="panel-help">
            Qui non ci sono sessioni da chiudere: l’idea stessa di logout non esiste. Se vuoi
            ripartire da zero, cancella l’archivio locale (profilo, diario e tentativi). L’azione
            è irreversibile: esporta prima, se ti serve.
          </p>
        </div>
        {confirmReset ? (
          <div className="form-actions" role="group" aria-label="Conferma azzeramento dati">
            <span className="confirm-label">Eliminare tutto dal browser?</span>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => resetMutation.mutate()}
              disabled={resetMutation.isPending}
            >
              <Eraser size={16} aria-hidden="true" />
              {resetMutation.isPending ? 'Azzeramento…' : 'Sì, elimina tutto'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => setConfirmReset(false)}>
              Annulla
            </button>
          </div>
        ) : (
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-outline btn-danger-text"
              onClick={() => setConfirmReset(true)}
            >
              <Eraser size={16} aria-hidden="true" />
              Reset dati locali
            </button>
          </div>
        )}
      </section>
    </section>
  )
}
