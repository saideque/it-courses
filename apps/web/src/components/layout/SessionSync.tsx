'use client'
import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useProgressStore } from '@/store/progressStore'
import { api } from '@/lib/api'

/**
 * Keeps the progress store (navbar XP/streak) in sync with the server:
 * fetches real stats on login/load, and clears them on logout.
 * Renders nothing.
 */
export function SessionSync() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const setStats = useProgressStore((s) => s.setStats)
  const reset = useProgressStore((s) => s.reset)

  useEffect(() => {
    if (!isAuthenticated) {
      reset()
      return
    }
    api.me
      .stats()
      .then((r) => setStats(r.data.data.totalXp, r.data.data.currentStreak))
      .catch(() => {})
  }, [isAuthenticated, setStats, reset])

  return null
}
