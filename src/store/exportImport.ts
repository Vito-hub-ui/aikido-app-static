// Export/import in busta JSON versionata. Regole:
// - export: serializza SOLO i campi previsti dal documento locale;
// - import: parses + valida integralmente PRIMA di qualsiasi scrittura, poi la
//   UI mostra un'anteprima e chiede conferma esplicita (non distruttivo);
// - ogni messaggio d'errore è italiano e derivato da testo sicuro (mai HTML
//   eseguito: i valori importati finiscono nel DOM solo come text node React).

import { AppError } from '../lib/errors'
import { DATA_VERSION, type ExportEnvelope, type LocalData } from '../model/types'
import { validateLocalData, type Issue } from './document'
import { peekDocument } from './repository'

export const EXPORT_KIND = 'aikido-app-static/export'

export interface ImportPreview {
  name: string | null
  belt: string | null
  journalCount: number
  attemptsCount: number
  exportedAt: string | null
}

export function buildEnvelope(current: LocalData = peekDocument()): ExportEnvelope {
  return {
    kind: EXPORT_KIND,
    version: DATA_VERSION,
    exported_at: new Date().toISOString(),
    profile: current.profile ? { ...current.profile } : null,
    journal: current.journal.map((entry) => ({ ...entry, technique_ids: [...entry.technique_ids] })),
    attempts: current.attempts.map((attempt) => ({
      ...attempt,
      answers: Array.isArray(attempt.answers) ? attempt.answers.map((answer) => ({ ...answer })) : undefined,
    })),
  }
}

export function serializeExport(envelope?: ExportEnvelope): string {
  const payload = envelope ?? buildEnvelope()
  return JSON.stringify(payload, null, 2)
}

export function exportFileName(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `aikido-app-dati-${y}-${m}-${d}.json`
}

/** Avvia il download nel browser. Nessun contenuto remoto, nessun HTML. */
export function downloadExport(): string {
  const name = exportFileName()
  const blob = new Blob([serializeExport()], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  // Rilascio asincrono differito: alcuni browser richiedono qualche ms.
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
  return name
}

export class ImportError extends AppError {
  readonly issues: Issue[]

  constructor(message: string, issues: Issue[]) {
    const fields: Record<string, string[]> = {}
    for (const single of issues.slice(0, 40)) {
      if (!fields[single.field]) fields[single.field] = []
      if (!fields[single.field].includes(single.message)) fields[single.field].push(single.message)
    }
    super(message, 'INVALID_IMPORT', fields)
    this.name = 'ImportError'
    this.issues = issues
  }
}

/**
 * Analizza il testo di un file senza toccare lo storage. Ritorna il documento
 * validato (pronto per essere confermato) o un ImportError con la lista delle
 * ragioni, in italiano.
 */
export function parseImport(text: string): { doc: LocalData; preview: ImportPreview } {
  if (text.length > 4 * 1024 * 1024) {
    throw new ImportError('Il file è troppo grande (limite 4 MB).', [
      { path: 'root', field: 'file', message: 'Il file è troppo grande (limite 4 MB).' },
    ])
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new ImportError('Il file non contiene JSON valido.', [
      { path: 'root', field: 'file', message: 'Il file non contiene JSON valido.' },
    ])
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new ImportError('Il file non è un export di Aikido App.', [
      { path: 'root', field: 'file', message: 'Il file non è un export di Aikido App.' },
    ])
  }
  const record = parsed as Record<string, unknown>
  if (record.kind !== EXPORT_KIND) {
    throw new ImportError('Il file non è un export di Aikido App.', [
      { path: 'kind', field: 'kind', message: 'Tipo di file non riconosciuto.' },
    ])
  }
  if (typeof record.version !== 'number' || record.version > DATA_VERSION) {
    throw new ImportError(
      `Versione dell’export non supportata (file: ${String(record.version)}, supportata: ${DATA_VERSION}).`,
      [{ path: 'version', field: 'version', message: 'Versione dell’export non supportata.' }],
    )
  }
  const { kind: _kind, exported_at: _exportedAt, ...documentFields } = record
  const result = validateLocalData({ ...documentFields, version: DATA_VERSION })
  if (!result.ok) {
    throw new ImportError('Il file non è un export valido di Aikido App.', result.issues)
  }
  return { doc: result.data, preview: previewOf(result.data, record.exported_at) }
}

function previewOf(doc: LocalData, exportedAt: unknown): ImportPreview {
  return {
    name: doc.profile?.name ?? null,
    belt: doc.profile?.belt_level ?? null,
    journalCount: doc.journal.length,
    attemptsCount: doc.attempts.length,
    exportedAt: typeof exportedAt === 'string' ? exportedAt : null,
  }
}
