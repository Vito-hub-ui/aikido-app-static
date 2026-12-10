// Chiavi TanStack Query centralizzate: le mutation e la subscription del
// repository invalidano sempre tramite queste, mai con lettere sparse.
export const queryKeys = {
  profile: ['profile'] as const,
  belts: ['belts'] as const,
  techniques: (category: string, beltLevel: string) =>
    ['techniques', { category, belt_level: beltLevel }] as const,
  technique: (id: string) => ['technique', id] as const,
  glossary: (search: string) => ['glossary', search] as const,
  journal: ['journal'] as const,
  stats: ['stats'] as const,
  quizzes: ['quizzes'] as const,
  quiz: (id: string) => ['quiz', id] as const,
  storageHealth: ['storage-health'] as const,
}
