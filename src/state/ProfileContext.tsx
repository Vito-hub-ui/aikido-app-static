import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../store/keys'
import * as repo from '../store/repository'
import { subscribe } from '../store/repository'
import type { Profile } from '../model/types'

export interface ProfileInput {
  name: string
  belt_level: string
}

interface ProfileContextValue {
  profile: Profile | null
  /** Caricamento iniziale del documento locale (sincrono ma asincrono di interfaccia). */
  ready: boolean
  storageAvailable: boolean
  saveProfile: (input: ProfileInput) => Promise<Profile>
  resetAll: () => Promise<void>
}

const ProfileContext = createContext<ProfileContextValue | null>(null)

export function ProfileProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  // Ogni commit del repository (profilo, diario, tentativi, import, reset)
  // invalida le query: dashboard, diario, quiz e header leggono sempre
  // dall'unico documento locale, aggiornato insieme.
  useEffect(() => {
    const unsubscribe = subscribe(() => {
      void queryClient.invalidateQueries()
    })
    return unsubscribe
  }, [queryClient])

  const profileQuery = useQuery({
    queryKey: queryKeys.profile,
    queryFn: () => repo.getProfile(),
    staleTime: Infinity,
  })

  const saveMutation = useMutation({
    mutationFn: (input: ProfileInput) => repo.saveProfile(input),
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.profile, saved)
    },
  })

  const resetMutation = useMutation({
    mutationFn: () => repo.resetAll(),
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.profile, null)
    },
  })

  const saveProfile = useCallback(
    async (input: ProfileInput) => saveMutation.mutateAsync(input),
    [saveMutation],
  )
  const resetAll = useCallback(async () => resetMutation.mutateAsync(), [resetMutation])

  const storageHealth = repo.getStorageHealth()

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile: profileQuery.data ?? null,
      ready: !profileQuery.isPending,
      storageAvailable: storageHealth.available,
      saveProfile,
      resetAll,
    }),
    [profileQuery.data, profileQuery.isPending, saveProfile, resetAll, storageHealth.available],
  )

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext)
  if (!context) throw new Error('useProfile deve essere usato dentro ProfileProvider')
  return context
}
