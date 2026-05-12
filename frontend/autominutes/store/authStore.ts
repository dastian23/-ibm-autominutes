'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthSession, User } from '@/lib/types'

interface AuthState {
  user: User | null
  setSession: (session: AuthSession) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setSession: (session) => set({ user: session.user }),
      clear: () => set({ user: null }),
    }),
    { name: 'autominutes-auth' },
  ),
)

export const selectIsAuthenticated = (s: AuthState) => s.user !== null
