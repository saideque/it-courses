'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@it-courses/shared'
import { api, setTokens, clearTokens, getRefreshToken, setOnAuthFailure } from '@/lib/api'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  hasHydrated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      // Becomes true once persisted state has been read back on the client.
      // Protected pages wait for this before deciding to redirect.
      hasHydrated: false,

      login: async (email, password) => {
        const res = await api.auth.login(email, password)
        const { accessToken, refreshToken, user } = res.data.data
        setTokens(accessToken, refreshToken)
        set({ user, isAuthenticated: true })
      },

      register: async (email, password) => {
        const res = await api.auth.register(email, password)
        const { accessToken, refreshToken, user } = res.data.data
        setTokens(accessToken, refreshToken)
        set({ user, isAuthenticated: true })
      },

      logout: async () => {
        const refreshToken = getRefreshToken()
        if (refreshToken) await api.auth.logout(refreshToken).catch(() => {})
        clearTokens()
        set({ user: null, isAuthenticated: false })
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: 'auth-storage',
      partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hasHydrated = true
      },
    },
  ),
)

// When a token refresh fails, the API layer calls this to reset auth state.
setOnAuthFailure(() => {
  useAuthStore.setState({ user: null, isAuthenticated: false })
})
