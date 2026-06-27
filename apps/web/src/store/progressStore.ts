'use client'
import { create } from 'zustand'

interface ProgressState {
  completedLessons: Set<string>
  totalXp: number
  currentStreak: number
  pendingAchievements: string[]
  markComplete: (lessonId: string, xp: number) => void
  setStreak: (n: number) => void
  setStats: (totalXp: number, currentStreak: number) => void
  addAchievement: (type: string) => void
  clearAchievements: () => void
  reset: () => void
}

export const useProgressStore = create<ProgressState>()((set) => ({
  completedLessons: new Set(),
  totalXp: 0,
  currentStreak: 0,
  pendingAchievements: [],

  markComplete: (lessonId, xp) =>
    set(s => ({ completedLessons: new Set([...s.completedLessons, lessonId]), totalXp: s.totalXp + xp })),

  setStreak: (n) => set({ currentStreak: n }),

  // Hydrate the navbar/lesson stats from the server on load.
  setStats: (totalXp, currentStreak) => set({ totalXp, currentStreak }),

  addAchievement: (type) => set(s => ({ pendingAchievements: [...s.pendingAchievements, type] })),
  clearAchievements: () => set({ pendingAchievements: [] }),

  reset: () => set({ completedLessons: new Set(), totalXp: 0, currentStreak: 0, pendingAchievements: [] }),
}))
