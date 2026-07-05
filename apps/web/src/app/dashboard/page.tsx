'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { ContinueItem } from '@/types'
import { useAuthStore } from '@/store/authStore'
import { api } from '@/lib/api'
import { XpBadge } from '@/components/gamification/XpBadge'
import { StreakBadge } from '@/components/gamification/StreakBadge'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Trophy, BookOpen, Flame, ArrowRight } from 'lucide-react'

const ACHIEVEMENT_LABELS: Record<string, string> = {
  FIRST_LESSON: 'Первый урок',  FIRST_COURSE: 'Первый курс',
  STREAK_7: 'Серия 7 дней',     STREAK_30: 'Серия 30 дней',
  XP_100: '100 XP',             XP_1000: '1000 XP',
}

type DashboardStats = {
  totalXp: number
  currentStreak: number
  longestStreak: number
  completedLessons: number
  completedCourses: number
  achievements: Array<{ id: string; type: string; unlockedAt: string }>
}

export default function DashboardPage() {
  const { isAuthenticated, user, hasHydrated } = useAuthStore()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [continueItems, setContinueItems] = useState<ContinueItem[]>([])
  const [upgraded, setUpgraded] = useState(false)

  useEffect(() => {
    if (!hasHydrated) return // wait until persisted auth state is restored
    if (!isAuthenticated) { router.push('/auth/login'); return }
    api.me.stats().then(r => setStats(r.data.data as DashboardStats))
    api.me.continue().then(r => setContinueItems(r.data.data)).catch(() => {})
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('upgraded') === '1') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- post-mount client-only read of the Stripe redirect flag
      setUpgraded(true)
    }
  }, [hasHydrated, isAuthenticated, router])

  if (!stats) return <div className="flex items-center justify-center h-64 text-text-muted">Загрузка...</div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {upgraded && (
        <div className="mb-6 rounded-card border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
          🎉 Поздравляем! Premium активирован — все курсы разблокированы.
        </div>
      )}
      <div className="flex items-center gap-3 mb-2">
        <h1 className="text-2xl font-semibold text-text-primary">Прогресс</h1>
        <XpBadge xp={stats.totalXp} />
        <StreakBadge streak={stats.currentStreak} />
      </div>
      <p className="text-text-muted text-sm mb-8">{user?.email}</p>

      {/* Continue learning */}
      {continueItems.length > 0 && (
        <div className="mb-12">
          <h2 className="text-base font-medium text-text-primary mb-4">Продолжить обучение</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {continueItems.map((item) => (
              <Link
                key={item.slug}
                href={`/courses/${item.slug}/lesson/${item.nextLessonId}`}
                className="group bg-bg-card border border-border rounded-card p-4 hover:border-border-strong transition-colors"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg shrink-0" style={{ background: `${item.iconColor}20` }}>
                    <div className="w-full h-full rounded-lg" style={{ background: item.iconColor, opacity: 0.5 }} />
                  </div>
                  <span className="flex-1 text-sm font-medium text-text-primary group-hover:text-accent transition-colors">{item.title}</span>
                  <ArrowRight size={15} className="text-text-hint group-hover:text-accent transition-colors" />
                </div>
                <ProgressBar value={(item.completed / item.total) * 100} />
                <p className="text-xs text-text-hint mt-1.5 tabular-nums">{item.completed}/{item.total} уроков</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {[
          { icon: <Flame size={18} className="text-accent" />, value: stats.totalXp, label: 'Всего XP' },
          { icon: <Flame size={18} className="text-accent" />, value: stats.currentStreak, label: 'Текущая серия' },
          { icon: <BookOpen size={18} className="text-blue-400" />, value: stats.completedLessons, label: 'Уроков пройдено' },
          { icon: <Trophy size={18} className="text-amber-400" />, value: stats.achievements?.length ?? 0, label: 'Достижений' },
        ].map(s => (
          <Card key={s.label} className="text-center py-5">
            <div className="flex justify-center mb-2">{s.icon}</div>
            <p className="text-2xl font-semibold text-text-primary">{s.value}</p>
            <p className="text-xs text-text-hint mt-1">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Achievements */}
      {stats.achievements && stats.achievements.length > 0 && (
        <div>
          <h2 className="text-base font-medium text-text-primary mb-4">Достижения</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {stats.achievements.map(a => (
              <div key={a.id} className="flex items-center gap-3 bg-bg-card border border-border rounded-card px-4 py-3">
                <div className="w-8 h-8 rounded-full bg-amber-500/15 flex items-center justify-center shrink-0">
                  <Trophy size={15} className="text-amber-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary">{ACHIEVEMENT_LABELS[a.type] ?? a.type}</p>
                  <p className="text-xs text-text-hint">{new Date(a.unlockedAt).toLocaleDateString('ru')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
