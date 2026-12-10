import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'

// jsdom non implementa lo scrolling: le pagine chiamano window.scrollTo dopo
// certain operations (openEdit, invio quiz); lo stub silenzia il warning.
Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true })

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
