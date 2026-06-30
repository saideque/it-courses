'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { useProgressStore } from '@/store/progressStore'
import { Flame, Terminal } from 'lucide-react'

export function Navbar() {
  const { isAuthenticated, logout } = useAuthStore()
  const { totalXp, currentStreak } = useProgressStore()

  // Persisted auth state rehydrates only on the client; gate auth-dependent UI
  // until after mount so the first client render matches the server (logged out).
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const authed = mounted && isAuthenticated

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-bg-page/90 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
            <Terminal size={15} className="text-white" />
          </div>
          <span className="font-semibold text-text-primary">CodeHive</span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/courses" className="text-sm text-text-muted hover:text-text-primary transition-colors">Курсы</Link>
          {authed && (
            <>
              <Link href="/dashboard" className="text-sm text-text-muted hover:text-text-primary transition-colors">Прогресс</Link>
              <Link href="/profile" className="text-sm text-text-muted hover:text-text-primary transition-colors">Профиль</Link>
            </>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {authed ? (
            <>
              {currentStreak > 0 && (
                <div className="hidden sm:flex items-center gap-1 text-sm text-text-muted">
                  <Flame size={14} className="text-accent" />
                  <span>{currentStreak}</span>
                </div>
              )}
              <span className="hidden sm:block text-sm text-text-hint">{totalXp} XP</span>
              <Button variant="ghost" size="sm" onClick={() => void logout()}>Выйти</Button>
            </>
          ) : (
            <>
              <Link href="/auth/login">
                <Button variant="outline" size="sm">Войти</Button>
              </Link>
              <Link href="/auth/register">
                <Button variant="primary" size="sm">Начать</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
