'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { setTokenGetter } from '@/lib/api/client'
import type { AuthSession, User } from '@/lib/types'

interface AuthState {
  user: User | null
  token: string | null
  setSession: (session: AuthSession) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setSession: (session) => {
        set({ user: session.user, token: session.token })
      },
      clear: () => set({ user: null, token: null }),
    }),
    { name: 'autominutes-auth' },
  ),
)

setTokenGetter(() => useAuthStore.getState().token)
