'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@it-courses/shared'
import { api } from '@/lib/api'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  isAuthenticated: boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const res = await api.auth.login(email, password)
        const { accessToken, refreshToken, user } = res.data.data
        localStorage.setItem('accessToken', accessToken)
        set({ user, accessToken, refreshToken, isAuthenticated: true })
      },

      register: async (email, password) => {
        const res = await api.auth.register(email, password)
        const { accessToken, refreshToken, user } = res.data.data
        localStorage.setItem('accessToken', accessToken)
        set({ user, accessToken, refreshToken, isAuthenticated: true })
      },

      logout: async () => {
        const { refreshToken } = get()
        if (refreshToken) await api.auth.logout(refreshToken).catch(() => {})
        localStorage.removeItem('accessToken')
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false })
      },
    }),
    { name: 'auth-storage', partialize: s => ({ user: s.user, refreshToken: s.refreshToken }) }
  )
)
