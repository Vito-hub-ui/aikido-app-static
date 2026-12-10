// Suite ereditata dalla versione full-stack (normalizeErrorPayload robusta),
// adattata al mondo statico: niente status HTTP, messaggi locali in italiano.

import { describe, expect, it } from 'vitest'
import {
  AppError,
  CODE_MESSAGES,
  describeError,
  firstFieldMessages,
  issuesToError,
  normalizeErrorPayload,
  usableText,
} from './errors'

describe('normalizeErrorPayload — payload strutturati (import e dati esterni)', () => {
  it('usa message e mappa i fields da loc ultimo segmento', () => {
    const error = normalizeErrorPayload(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Controlla i dati inseriti.',
          fields: [{ loc: ['body', 'email'], message: 'Inserisci un indirizzo valido.' }],
        },
      },
      'VALIDATION_ERROR',
    )
    expect(error).toBeInstanceOf(AppError)
    expect(error.message).toBe('Controlla i dati inseriti.')
    expect(error.code).toBe('VALIDATION_ERROR')
    expect(error.fieldError('email')).toBe('Inserisci un indirizzo valido.')
  })

  it('traduce il codice noto nel messaggio italiano quando message manca', () => {
    const error = normalizeErrorPayload(
      { error: { code: 'STORAGE_UNAVAILABLE', fields: [{ loc: ['root'], message: 'Storage negato.' }] } },
      'UNEXPECTED',
    )
    expect(error.code).toBe('STORAGE_UNAVAILABLE')
    expect(error.fieldError('root')).toBe('Storage negato.')
  })

  it('gestisce error come stringa semplice', () => {
    const error = normalizeErrorPayload({ error: 'Blocco non valido.' }, 'UNEXPECTED')
    expect(error.message).toBe('Blocco non valido.')
  })

  it('gestisce error come array di stringhe senza far esplodere il render', () => {
    const error = normalizeErrorPayload({ error: ['Campodata mancante', 'Durata non valida'] }, 'UNEXPECTED')
    expect(error.message).toBe('Campodata mancante · Durata non valida')
  })

  it('gestisce error come array di oggetti con loc/message', () => {
    const error = normalizeErrorPayload(
      {
        error: [
          { loc: ['body', 'name'], message: 'Nome troppo corto.' },
          { loc: ['profile', 'belt_level', 0], message: 'Grado sconosciuto.' },
        ],
      },
      'UNEXPECTED',
    )
    expect(error.fieldError('name')).toBe('Nome troppo corto.')
    expect(error.fieldError('belt_level')).toBe('Grado sconosciuto.')
    expect(error.message).toBe('Controlla i dati inseriti.')
  })

  it('accetta fields anche come record { campo: messaggio | messaggio[] }', () => {
    const error = normalizeErrorPayload(
      {
        error: {
          code: 'VALIDATION_ERROR',
          fields: {
            notes: 'Massimo 5000 caratteri.',
            technique_ids: ['Massimo 20 tecniche.', 'ID duplicato.'],
          },
        },
      },
      'VALIDATION_ERROR',
    )
    expect(error.fieldError('notes')).toBe('Massimo 5000 caratteri.')
    expect(error.fields.technique_ids).toEqual(['Massimo 20 tecniche.', 'ID duplicato.'])
    expect(error.message).toBe('Controlla i dati inseriti.')
  })

  it('interpreta issues come lista di path/message (stile validatore import)', () => {
    const error = normalizeErrorPayload(
      { issues: [{ path: 'journal.2.date', message: 'Data non valida.' }] },
      'INVALID_IMPORT',
    )
    expect(error.fieldError('date')).toBe('Data non valida.')
  })

  it('con payload vuoto usa messaggi amichevoli di fallback', () => {
    expect(normalizeErrorPayload(undefined, 'NOT_FOUND').message).toBe(
      'Elemento non presente nel catalogo locale.',
    )
    expect(normalizeErrorPayload(null, 'STORAGE_FULL').message).toBe(CODE_MESSAGES.STORAGE_FULL)
  })

  it('non renderizza mai oggetti grezzi o [object Object]', () => {
    const casi: unknown[] = [
      { oops: { deep: [{ huh: 1 }] } },
      { error: {} },
      { error: { fields: 'non-una-lista' } },
      ['inatteso', { nid: [1, 2] }],
      'plain-text-sconosciuto',
    ]
    for (const payload of casi) {
      const error = normalizeErrorPayload(payload, 'UNEXPECTED')
      expect(error.message.length).toBeGreaterThan(0)
      expect(error.message).not.toContain('[object Object]')
      expect(error.message).not.toContain('plain-text')
    }
  })

  it('scarta stringhe HTML dal payload', () => {
    expect(usableText('<html><body>errore</body></html>')).toBe('')
    const error = normalizeErrorPayload('<html><body>502 Bad Gateway</body></html>', 'UNEXPECTED')
    expect(error.message).toBe(CODE_MESSAGES.UNEXPECTED)
    expect(error.message).not.toContain('<')
  })

  it('tronca messaggi lunghissimi', () => {
    const error = normalizeErrorPayload({ error: 'x'.repeat(600) }, 'UNEXPECTED')
    expect(error.message.length).toBeLessThanOrEqual(240)
  })
})

describe('issuesToError', () => {
  it('costruisce un errore di validazione da problemi strutturati', () => {
    const error = issuesToError(
      [
        { field: 'version', message: 'Versione non supportata.' },
        { field: 'journal', message: 'Elenco non valido.' },
      ],
      'File non valido.',
    )
    expect(error.code).toBe('VALIDATION_ERROR')
    expect(error.message).toBe('Controlla i dati inseriti.')
    expect(error.fieldError('version')).toBe('Versione non supportata.')
    expect(error.fieldError('journal')).toBe('Elenco non valido.')
  })

  it('senza campi nominali usa il primo messaggio generale', () => {
    const error = issuesToError(['Il file non è JSON.'], 'Fallback.', 'INVALID_IMPORT')
    expect(error.message).toBe('Il file non è JSON.')
    expect(error.code).toBe('INVALID_IMPORT')
  })
})

describe('describeError', () => {
  it('gestisce AppError, Error generici e valori sconosciuti', () => {
    expect(describeError(new AppError('Esploso', 'UNEXPECTED'))).toBe('Esploso')
    expect(describeError(new TypeError('window is not defined'))).toBe(CODE_MESSAGES.UNEXPECTED)
    expect(describeError({ strano: true })).toBe(CODE_MESSAGES.UNEXPECTED)
  })
})

describe('firstFieldMessages', () => {
  it('appiattisce al primo messaggio per campo', () => {
    expect(firstFieldMessages({ email: ['A', 'B'], name: ['C'] })).toEqual({ email: 'A', name: 'C' })
  })
})
