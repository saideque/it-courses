'use client'
import { useEffect } from 'react'
import { useProgressStore } from '@/store/progressStore'
import { Trophy } from 'lucide-react'

const LABELS: Record<string, string> = {
  FIRST_LESSON: 'Первый урок!',
  FIRST_COURSE:  'Первый курс завершён!',
  STREAK_7:      '7-дневная серия!',
  STREAK_30:     '30-дневная серия!',
  XP_100:        '100 XP заработано!',
  XP_1000:       '1000 XP достигнуто!',
}

export function AchievementToast() {
  const { pendingAchievements, clearAchievements } = useProgressStore()

  useEffect(() => {
    if (pendingAchievements.length > 0) {
      const timer = setTimeout(clearAchievements, 3500)
      return () => clearTimeout(timer)
    }
  }, [pendingAchievements, clearAchievements])

  if (pendingAchievements.length === 0) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {pendingAchievements.map(type => (
        <div key={type} className="flex items-center gap-3 bg-bg-card border border-accent/30 rounded-card px-4 py-3 shadow-lg animate-slide-in-right">
          <div className="w-8 h-8 rounded-full bg-accent/15 flex items-center justify-center">
            <Trophy size={16} className="text-accent" />
          </div>
          <div>
            <p className="text-xs text-text-muted">Достижение разблокировано</p>
            <p className="text-sm font-medium text-text-primary">{LABELS[type] ?? type}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
