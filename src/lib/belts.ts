import { listBelts } from '../model/catalog'
import type { Belt } from '../model/types'

// Nell'app statica le cinture sono il catalogo incorporato: la lista live della
// versione full-stack (GET /belts) è ora il catalogo stesso, ordinato per grado.
export const BELT_FALLBACK: Belt[] = listBelts()

export const BELT_OPTIONS = BELT_FALLBACK.map((belt) => ({
  value: belt.id,
  label: `${belt.name} · ${belt.color}`,
}))

export function resolveBelts(): Belt[] {
  return BELT_FALLBACK
}

export function beltByLevel(level: string | undefined, belts: Belt[]): Belt | undefined {
  if (!level) return undefined
  return belts.find((belt) => belt.id === level)
}

export function beltLabel(level: string | undefined, belts: Belt[]): string {
  const belt = beltByLevel(level, belts)
  return belt?.name ?? level ?? 'Non indicata'
}
