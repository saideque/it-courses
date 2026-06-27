# Phase 3: Frontend — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete Next.js 14 App Router frontend — landing page, course catalog, interactive lesson page with Monaco Editor, user dashboard, and auth forms — all in the dark theme with coral accent.

**Architecture:** App Router with Server Components where possible (catalog, landing). Client Components for interactive parts (Monaco Editor, auth forms, progress tracking). Zustand for client-side auth/progress state. API calls via an `api.ts` client wrapper.

**Tech Stack:** Next.js 14 App Router, TypeScript, Tailwind CSS (dark config from Phase 1), Monaco Editor, Zustand, Framer Motion, Lucide React, react-markdown, Axios

**Prerequisites:** Phase 1 complete (Next.js scaffolded, Tailwind configured). Phase 2 API running on port 4000.

---

## File Map

```
apps/web/src/
├── app/
│   ├── layout.tsx                      ← root layout (already done Phase 1)
│   ├── globals.css                     ← (already done Phase 1)
│   ├── page.tsx                        ← landing page
│   ├── courses/
│   │   ├── page.tsx                    ← course catalog
│   │   └── [slug]/
│   │       ├── page.tsx                ← course overview
│   │       └── lesson/
│   │           └── [lessonId]/
│   │               └── page.tsx        ← lesson page (split layout)
│   ├── dashboard/
│   │   └── page.tsx                    ← user stats + progress
│   ├── auth/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── premium/
│       └── page.tsx
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   └── ProgressBar.tsx
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── landing/
│   │   ├── HeroSection.tsx
│   │   ├── StatsRow.tsx
│   │   └── CoursesPreviewGrid.tsx
│   ├── courses/
│   │   ├── CourseCard.tsx
│   │   └── FilterBar.tsx
│   ├── lesson/
│   │   ├── TheoryPanel.tsx
│   │   ├── CodeEditor.tsx             ← Monaco wrapper (client component)
│   │   ├── ConsoleOutput.tsx
│   │   └── ProgressSteps.tsx
│   ├── gamification/
│   │   ├── XpBadge.tsx
│   │   ├── StreakBadge.tsx
│   │   └── AchievementToast.tsx
│   └── mascot/
│       └── BitMascot.tsx
├── lib/
│   ├── api.ts                          ← typed axios API client
│   └── utils.ts                        ← cn() classnames helper
├── store/
│   ├── authStore.ts                    ← Zustand: user, tokens, login/logout
│   └── progressStore.ts               ← Zustand: xp, streak, lesson progress
└── types/
    └── index.ts                        ← re-export from @it-courses/shared
```

---

### Task 1: Utility helpers and API client

**Files:**
- Create: `apps/web/src/lib/utils.ts`
- Create: `apps/web/src/lib/api.ts`
- Create: `apps/web/src/types/index.ts`

- [ ] **Step 1: Create `apps/web/src/lib/utils.ts`**

```typescript
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatXp(xp: number): string {
  return xp >= 1000 ? `${(xp / 1000).toFixed(1)}k` : String(xp)
}
```

- [ ] **Step 2: Create `apps/web/src/lib/api.ts`**

```typescript
import axios from 'axios'
import type { Course, Lesson, UserStats, CodeSubmission, CodeResult, AuthTokens, User } from '@it-courses/shared'

const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
  timeout: 15000,
})

// Attach access token from localStorage on each request
http.interceptors.request.use(config => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const api = {
  auth: {
    register: (email: string, password: string) =>
      http.post<{ data: { accessToken: string; refreshToken: string; user: User } }>('/auth/register', { email, password }),
    login: (email: string, password: string) =>
      http.post<{ data: { accessToken: string; refreshToken: string; user: User } }>('/auth/login', { email, password }),
    logout: (refreshToken: string) =>
      http.post('/auth/logout', { refreshToken }),
  },
  courses: {
    list: () => http.get<{ data: Course[] }>('/courses'),
    getBySlug: (slug: string) => http.get<{ data: Course & { lessons: Lesson[] } }>(`/courses/${slug}`),
  },
  lessons: {
    getById: (id: string) => http.get<{ data: Lesson }>(`/lessons/${id}`),
  },
  progress: {
    getAll: () => http.get<{ data: { progress: any[]; totalXp: number; completedLessons: number } }>('/progress'),
    complete: (lessonId: string) => http.post('/progress/complete', { lessonId }),
  },
  me: {
    stats: () => http.get<{ data: UserStats }>('/me/stats'),
  },
  code: {
    submit: (payload: CodeSubmission) =>
      http.post<{ data: CodeResult }>('/code/submit', payload),
  },
}
```

- [ ] **Step 3: Create `apps/web/src/types/index.ts`**

```typescript
export type * from '@it-courses/shared'
```

- [ ] **Step 4: Create `.env.local` for web**

```bash
# apps/web/.env.local
NEXT_PUBLIC_API_URL=http://localhost:4000
```

- [ ] **Step 5: Commit**

```bash
cd apps/web && git add src/lib/ src/types/
cd ../.. && git commit -m "feat: web api client and utils"
```

---

### Task 2: Zustand stores

**Files:**
- Create: `apps/web/src/store/authStore.ts`
- Create: `apps/web/src/store/progressStore.ts`

- [ ] **Step 1: Create `apps/web/src/store/authStore.ts`**

```typescript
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
```

- [ ] **Step 2: Create `apps/web/src/store/progressStore.ts`**

```typescript
'use client'
import { create } from 'zustand'

interface ProgressState {
  completedLessons: Set<string>
  totalXp: number
  currentStreak: number
  pendingAchievements: string[]
  markComplete: (lessonId: string, xp: number) => void
  setStreak: (n: number) => void
  addAchievement: (type: string) => void
  clearAchievements: () => void
}

export const useProgressStore = create<ProgressState>()((set) => ({
  completedLessons: new Set(),
  totalXp: 0,
  currentStreak: 0,
  pendingAchievements: [],

  markComplete: (lessonId, xp) =>
    set(s => ({ completedLessons: new Set([...s.completedLessons, lessonId]), totalXp: s.totalXp + xp })),

  setStreak: (n) => set({ currentStreak: n }),
  addAchievement: (type) => set(s => ({ pendingAchievements: [...s.pendingAchievements, type] })),
  clearAchievements: () => set({ pendingAchievements: [] }),
}))
```

- [ ] **Step 3: Commit**

```bash
git add apps/web/src/store/
git commit -m "feat: auth and progress zustand stores"
```

---

### Task 3: Base UI components

**Files:**
- Create: `apps/web/src/components/ui/Button.tsx`
- Create: `apps/web/src/components/ui/Card.tsx`
- Create: `apps/web/src/components/ui/Badge.tsx`
- Create: `apps/web/src/components/ui/ProgressBar.tsx`

- [ ] **Step 1: Create `apps/web/src/components/ui/Button.tsx`**

```typescript
import { cn } from '@/lib/utils'
import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'outline'
  size?: 'sm' | 'md'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        size === 'sm' && 'text-sm px-3 py-1.5',
        size === 'md' && 'text-sm px-5 py-2.5',
        variant === 'primary' && 'bg-accent text-white hover:bg-accent-hover',
        variant === 'ghost' && 'text-text-muted hover:text-text-primary hover:bg-bg-elevated',
        variant === 'outline' && 'border border-border text-text-primary hover:border-border-strong hover:bg-bg-elevated',
        props.disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      {...props}
    />
  )
)
Button.displayName = 'Button'
```

- [ ] **Step 2: Create `apps/web/src/components/ui/Card.tsx`**

```typescript
import { cn } from '@/lib/utils'
import { HTMLAttributes } from 'react'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('bg-bg-card border border-border rounded-card p-4', className)}
      {...props}
    />
  )
}
```

- [ ] **Step 3: Create `apps/web/src/components/ui/Badge.tsx`**

```typescript
import { cn } from '@/lib/utils'

interface BadgeProps {
  variant?: 'default' | 'premium' | 'free' | 'beginner' | 'intermediate' | 'advanced'
  children: React.ReactNode
  className?: string
}

const variantStyles = {
  default:      'bg-bg-elevated text-text-muted border border-border',
  premium:      'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  free:         'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  beginner:     'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  intermediate: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  advanced:     'bg-purple-500/15 text-purple-400 border border-purple-500/30',
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full', variantStyles[variant], className)}>
      {children}
    </span>
  )
}
```

- [ ] **Step 4: Create `apps/web/src/components/ui/ProgressBar.tsx`**

```typescript
import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number      // 0-100
  className?: string
  showLabel?: boolean
}

export function ProgressBar({ value, className, showLabel }: ProgressBarProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex-1 bg-bg-elevated rounded-full h-1.5 overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-500 rounded-full"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      {showLabel && <span className="text-xs text-text-hint tabular-nums">{Math.round(value)}%</span>}
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/components/ui/
git commit -m "feat: base UI components (Button, Card, Badge, ProgressBar)"
```

---

### Task 4: Layout (Navbar + Footer)

**Files:**
- Create: `apps/web/src/components/layout/Navbar.tsx`
- Create: `apps/web/src/components/layout/Footer.tsx`
- Modify: `apps/web/src/app/layout.tsx`

- [ ] **Step 1: Create `apps/web/src/components/layout/Navbar.tsx`**

```typescript
'use client'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { useProgressStore } from '@/store/progressStore'
import { Flame, Terminal } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const { totalXp, currentStreak } = useProgressStore()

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
          {isAuthenticated && (
            <Link href="/dashboard" className="text-sm text-text-muted hover:text-text-primary transition-colors">Прогресс</Link>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {currentStreak > 0 && (
                <div className="hidden sm:flex items-center gap-1 text-sm text-text-muted">
                  <Flame size={14} className="text-accent" />
                  <span>{currentStreak}</span>
                </div>
              )}
              <span className="hidden sm:block text-sm text-text-hint">{totalXp} XP</span>
              <Button variant="ghost" size="sm" onClick={logout}>Выйти</Button>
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
```

- [ ] **Step 2: Create `apps/web/src/components/layout/Footer.tsx`**

```typescript
import Link from 'next/link'
import { Terminal } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-border mt-24 py-10">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center">
            <Terminal size={12} className="text-white" />
          </div>
          <span className="text-sm font-medium text-text-primary">CodeHive</span>
        </div>
        <p className="text-xs text-text-hint">© 2026 CodeHive. Учись программировать бесплатно.</p>
        <div className="flex gap-4 text-xs text-text-muted">
          <Link href="/courses" className="hover:text-text-primary transition-colors">Курсы</Link>
          <Link href="/premium" className="hover:text-text-primary transition-colors">Premium</Link>
        </div>
      </div>
    </footer>
  )
}
```

- [ ] **Step 3: Update `apps/web/src/app/layout.tsx` to include Navbar + Footer**

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

const inter = Inter({ subsets: ['latin', 'cyrillic'] })

export const metadata: Metadata = {
  title: 'CodeHive — учись программировать',
  description: '20+ интерактивных курсов по программированию бесплатно',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="dark">
      <body className={`${inter.className} bg-bg-page text-text-primary min-h-screen flex flex-col`}>
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/web/src/components/layout/ apps/web/src/app/layout.tsx
git commit -m "feat: navbar and footer layout"
```

---

### Task 5: Mascot component and gamification badges

**Files:**
- Create: `apps/web/src/components/mascot/BitMascot.tsx`
- Create: `apps/web/src/components/gamification/XpBadge.tsx`
- Create: `apps/web/src/components/gamification/StreakBadge.tsx`
- Create: `apps/web/src/components/gamification/AchievementToast.tsx`

- [ ] **Step 1: Create `apps/web/src/components/mascot/BitMascot.tsx`**

```typescript
export function BitMascot({ className = '' }: { className?: string }) {
  return (
    <div className={`relative select-none ${className}`} aria-label="Bit — маскот CodeHive" role="img">
      <svg viewBox="0 0 120 140" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        {/* Body */}
        <rect x="20" y="40" width="80" height="70" rx="20" fill="#23232E" stroke="#3A3A45" strokeWidth="1.5"/>
        {/* Head */}
        <rect x="25" y="10" width="70" height="55" rx="16" fill="#1A1A22" stroke="#2A2A33" strokeWidth="1.5"/>
        {/* Eyes */}
        <circle cx="45" cy="35" r="10" fill="#FF6B35" opacity="0.9"/>
        <circle cx="75" cy="35" r="10" fill="#FF6B35" opacity="0.9"/>
        <circle cx="45" cy="35" r="5" fill="#150A05"/>
        <circle cx="75" cy="35" r="5" fill="#150A05"/>
        {/* Eye shine */}
        <circle cx="47" cy="33" r="2" fill="white" opacity="0.7"/>
        <circle cx="77" cy="33" r="2" fill="white" opacity="0.7"/>
        {/* Mouth */}
        <path d="M48 52 Q60 62 72 52" stroke="#3A3A45" strokeWidth="2" strokeLinecap="round" fill="none"/>
        {/* Antenna */}
        <line x1="60" y1="10" x2="60" y2="0" stroke="#2A2A33" strokeWidth="2"/>
        <circle cx="60" cy="0" r="4" fill="#FF6B35"/>
        {/* Arms */}
        <rect x="2" y="55" width="18" height="30" rx="9" fill="#1A1A22" stroke="#2A2A33" strokeWidth="1.5"/>
        <rect x="100" y="55" width="18" height="30" rx="9" fill="#1A1A22" stroke="#2A2A33" strokeWidth="1.5"/>
        {/* Code tag on belly */}
        <rect x="35" y="65" width="50" height="20" rx="5" fill="#15151C"/>
        <text x="41" y="79" fontFamily="monospace" fontSize="10" fill="#7DD3A0">&lt;code/&gt;</text>
        {/* Feet */}
        <rect x="35" y="105" width="18" height="14" rx="7" fill="#1A1A22" stroke="#2A2A33" strokeWidth="1.5"/>
        <rect x="67" y="105" width="18" height="14" rx="7" fill="#1A1A22" stroke="#2A2A33" strokeWidth="1.5"/>
      </svg>
    </div>
  )
}
```

- [ ] **Step 2: Create `apps/web/src/components/gamification/XpBadge.tsx`**

```typescript
import { formatXp } from '@/lib/utils'
import { Zap } from 'lucide-react'

export function XpBadge({ xp }: { xp: number }) {
  return (
    <div className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium px-2 py-0.5 rounded-full">
      <Zap size={11} />
      <span>{formatXp(xp)} XP</span>
    </div>
  )
}
```

- [ ] **Step 3: Create `apps/web/src/components/gamification/StreakBadge.tsx`**

```typescript
import { Flame } from 'lucide-react'

export function StreakBadge({ streak }: { streak: number }) {
  if (streak === 0) return null
  return (
    <div className="inline-flex items-center gap-1 bg-accent/10 border border-accent/20 text-accent text-xs font-medium px-2 py-0.5 rounded-full">
      <Flame size={11} />
      <span>{streak} {streak === 1 ? 'день' : 'дней'}</span>
    </div>
  )
}
```

- [ ] **Step 4: Create `apps/web/src/components/gamification/AchievementToast.tsx`**

```typescript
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
        <div key={type} className="flex items-center gap-3 bg-bg-card border border-accent/30 rounded-card px-4 py-3 shadow-lg animate-in slide-in-from-right-4">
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
```

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/components/
git commit -m "feat: mascot Bit, XP/streak badges, achievement toast"
```

---

### Task 6: Landing page

**Files:**
- Create: `apps/web/src/components/landing/HeroSection.tsx`
- Create: `apps/web/src/components/landing/StatsRow.tsx`
- Create: `apps/web/src/components/landing/CoursesPreviewGrid.tsx`
- Modify: `apps/web/src/app/page.tsx`

- [ ] **Step 1: Create `apps/web/src/components/landing/HeroSection.tsx`**

```typescript
import Link from 'next/link'
import { BitMascot } from '@/components/mascot/BitMascot'
import { Button } from '@/components/ui/Button'
import { Flame } from 'lucide-react'

export function HeroSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 pt-16 pb-12 grid md:grid-cols-2 gap-12 items-center">
      <div>
        <div className="inline-flex items-center gap-1.5 bg-accent/10 border border-accent/20 text-accent text-xs font-medium px-3 py-1 rounded-full mb-6">
          <Flame size={12} />
          <span>20+ курсов · бесплатно</span>
        </div>

        <h1 className="text-4xl md:text-5xl font-semibold text-text-primary leading-tight mb-4">
          Учись программировать —<br />
          <span className="text-accent">весело и бесплатно</span>
        </h1>

        <p className="text-text-muted text-lg leading-relaxed mb-8">
          HTML, CSS, JavaScript, TypeScript, React, Angular, Node.js и ещё 13 языков.
          Пиши реальный код прямо в браузере.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link href="/auth/register">
            <Button size="md" variant="primary" className="px-7 py-3 text-base">
              Начать бесплатно
            </Button>
          </Link>
          <Link href="/courses">
            <Button size="md" variant="outline" className="px-7 py-3 text-base">
              Смотреть курсы
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex justify-center">
        <BitMascot className="w-52 h-60" />
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Create `apps/web/src/components/landing/StatsRow.tsx`**

```typescript
const stats = [
  { value: '20+', label: 'курсов' },
  { value: '500+', label: 'уроков' },
  { value: '50K+', label: 'студентов' },
  { value: '100%', label: 'бесплатно' },
]

export function StatsRow() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-10 border-y border-border">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map(s => (
          <div key={s.label} className="text-center">
            <p className="text-2xl font-semibold text-text-primary">{s.value}</p>
            <p className="text-sm text-text-hint mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 3: Create `apps/web/src/components/landing/CoursesPreviewGrid.tsx`**

```typescript
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

const PREVIEW_COURSES = [
  { slug: 'html',       title: 'HTML',       color: '#E34F26', lessons: 24 },
  { slug: 'css',        title: 'CSS',        color: '#2196F3', lessons: 28 },
  { slug: 'javascript', title: 'JavaScript', color: '#F7DF1E', lessons: 42 },
  { slug: 'typescript', title: 'TypeScript', color: '#3178C6', lessons: 36 },
  { slug: 'react',      title: 'React',      color: '#61DAFB', lessons: 38 },
  { slug: 'angular',    title: 'Angular',    color: '#DD0031', lessons: 30 },
  { slug: 'nodejs',     title: 'Node.js',    color: '#68A063', lessons: 34 },
  { slug: 'rest-api',   title: 'REST API',   color: '#FF6B35', lessons: 20 },
]

export function CoursesPreviewGrid() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-16">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-semibold text-text-primary">Популярные курсы</h2>
        <Link href="/courses" className="flex items-center gap-1 text-sm text-accent hover:underline">
          Все 20 <ChevronRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {PREVIEW_COURSES.map(c => (
          <Link key={c.slug} href={`/courses/${c.slug}`}>
            <div className="bg-bg-card border border-border rounded-card p-4 hover:border-border-strong transition-colors group">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                style={{ background: `${c.color}20` }}
              >
                <div className="w-5 h-5 rounded-sm" style={{ background: c.color }} />
              </div>
              <p className="text-sm font-medium text-text-primary group-hover:text-accent transition-colors">{c.title}</p>
              <p className="text-xs text-text-hint mt-1">{c.lessons} уроков</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Write `apps/web/src/app/page.tsx`**

```typescript
import { HeroSection } from '@/components/landing/HeroSection'
import { StatsRow } from '@/components/landing/StatsRow'
import { CoursesPreviewGrid } from '@/components/landing/CoursesPreviewGrid'

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsRow />
      <CoursesPreviewGrid />
    </>
  )
}
```

- [ ] **Step 5: Check in browser**

```bash
cd apps/web && pnpm dev
```

Open `http://localhost:3000` — dark landing page with Bit mascot, coral CTA, stats row, course cards.

- [ ] **Step 6: Commit**

```bash
cd ../.. && git add apps/web/src/
git commit -m "feat: landing page (hero, stats, course grid)"
```

---

### Task 7: Course catalog page

**Files:**
- Create: `apps/web/src/components/courses/CourseCard.tsx`
- Create: `apps/web/src/components/courses/FilterBar.tsx`
- Create: `apps/web/src/app/courses/page.tsx`

- [ ] **Step 1: Create `apps/web/src/components/courses/CourseCard.tsx`**

```typescript
import Link from 'next/link'
import type { Course } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Lock } from 'lucide-react'

const DIFFICULTY_LABEL: Record<string, string> = {
  BEGINNER: 'Начальный', INTERMEDIATE: 'Средний', ADVANCED: 'Продвинутый',
}

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/courses/${course.slug}`}>
      <div className="bg-bg-card border border-border rounded-card p-5 hover:border-border-strong transition-all group h-full flex flex-col">
        <div className="flex items-start justify-between mb-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${course.iconColor}20` }}>
            <div className="w-6 h-6 rounded-md" style={{ background: course.iconColor }} />
          </div>
          {course.isPremium
            ? <Badge variant="premium"><Lock size={10} className="mr-1" />Premium</Badge>
            : <Badge variant="free">Бесплатно</Badge>
          }
        </div>

        <h3 className="text-sm font-semibold text-text-primary group-hover:text-accent transition-colors mb-1">{course.title}</h3>
        <p className="text-xs text-text-hint leading-relaxed flex-1 mb-4 line-clamp-2">{course.description}</p>

        <div className="flex items-center justify-between">
          <span className="text-xs text-text-muted">{course.lessonCount} уроков</span>
          <Badge variant={course.difficulty.toLowerCase() as any}>{DIFFICULTY_LABEL[course.difficulty]}</Badge>
        </div>
      </div>
    </Link>
  )
}
```

- [ ] **Step 2: Create `apps/web/src/components/courses/FilterBar.tsx`**

```typescript
'use client'
import { cn } from '@/lib/utils'

const CATEGORIES = [
  { value: '', label: 'Все' },
  { value: 'FRONTEND', label: 'Frontend' },
  { value: 'BACKEND', label: 'Backend' },
  { value: 'DEVOPS', label: 'DevOps' },
  { value: 'API', label: 'API' },
]

interface FilterBarProps {
  active: string
  onChange: (v: string) => void
}

export function FilterBar({ active, onChange }: FilterBarProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {CATEGORIES.map(c => (
        <button
          key={c.value}
          onClick={() => onChange(c.value)}
          className={cn(
            'px-4 py-1.5 rounded-full text-sm font-medium border transition-colors',
            active === c.value
              ? 'bg-accent/15 border-accent/30 text-accent'
              : 'border-border text-text-muted hover:border-border-strong hover:text-text-primary'
          )}
        >
          {c.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Create `apps/web/src/app/courses/page.tsx`**

```typescript
'use client'
import { useEffect, useState } from 'react'
import type { Course } from '@/types'
import { api } from '@/lib/api'
import { CourseCard } from '@/components/courses/CourseCard'
import { FilterBar } from '@/components/courses/FilterBar'

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [filter, setFilter] = useState('')

  useEffect(() => {
    api.courses.list().then(r => setCourses(r.data.data))
  }, [])

  const visible = filter ? courses.filter(c => c.category === filter) : courses

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-semibold text-text-primary mb-2">Курсы</h1>
      <p className="text-text-muted mb-8">{courses.length} курсов · изучай в любом порядке</p>
      <FilterBar active={filter} onChange={setFilter} />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {visible.map(c => <CourseCard key={c.id} course={c} />)}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/web/src/
git commit -m "feat: course catalog page with filters"
```

---

### Task 8: Monaco code editor component

**Files:**
- Create: `apps/web/src/components/lesson/CodeEditor.tsx`
- Create: `apps/web/src/components/lesson/ConsoleOutput.tsx`

- [ ] **Step 1: Create `apps/web/src/components/lesson/CodeEditor.tsx`**

```typescript
'use client'
import Editor from '@monaco-editor/react'
import { Button } from '@/components/ui/Button'
import { Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'

interface CodeEditorProps {
  language: string
  starterCode: string
  onSubmit: (code: string) => Promise<void>
  isLoading?: boolean
}

export function CodeEditor({ language, starterCode, onSubmit, isLoading }: CodeEditorProps) {
  const [code, setCode] = useState(starterCode)

  const monacoLanguage = language === 'javascript' ? 'javascript'
    : language === 'typescript' ? 'typescript'
    : language === 'python' ? 'python'
    : language === 'java' ? 'java'
    : language === 'cpp' ? 'cpp'
    : language === 'css' ? 'css'
    : language === 'html' ? 'html'
    : 'plaintext'

  return (
    <div className="flex flex-col h-full bg-[#16161E] rounded-card overflow-hidden border border-border">
      {/* Editor toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-bg-elevated">
        <span className="text-xs text-text-muted font-mono">{language}</span>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setCode(starterCode)} title="Сбросить">
            <RotateCcw size={13} />
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onSubmit(code)}
            disabled={isLoading}
            className="gap-1.5"
          >
            <Play size={13} />
            {isLoading ? 'Запуск...' : 'Запустить'}
          </Button>
        </div>
      </div>

      {/* Monaco */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={monacoLanguage}
          value={code}
          onChange={v => setCode(v ?? '')}
          theme="vs-dark"
          options={{
            fontSize: 14,
            fontFamily: '"JetBrains Mono", monospace',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            renderLineHighlight: 'line',
            tabSize: 2,
            wordWrap: 'on',
            padding: { top: 12 },
          }}
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `apps/web/src/components/lesson/ConsoleOutput.tsx`**

```typescript
import type { CodeResult } from '@/types'
import { CheckCircle2, XCircle } from 'lucide-react'

interface ConsoleOutputProps {
  result: CodeResult | null
  isLoading: boolean
}

export function ConsoleOutput({ result, isLoading }: ConsoleOutputProps) {
  return (
    <div className="bg-[#16161E] border border-border rounded-card overflow-hidden">
      <div className="px-4 py-2 border-b border-border bg-bg-elevated">
        <span className="text-xs text-text-muted">Вывод</span>
      </div>

      <div className="p-4 min-h-[120px] font-mono text-sm">
        {isLoading && <p className="text-text-muted animate-pulse">Выполнение...</p>}

        {!isLoading && result && (
          <>
            {result.results.map(r => (
              <div key={r.testCaseId} className="flex items-start gap-2 mb-2">
                {r.passed
                  ? <CheckCircle2 size={15} className="text-emerald-400 mt-0.5 shrink-0" />
                  : <XCircle size={15} className="text-red-400 mt-0.5 shrink-0" />
                }
                <div>
                  <span className={r.passed ? 'text-emerald-400' : 'text-red-400'}>{r.description}</span>
                  {!r.passed && r.actualOutput && (
                    <p className="text-text-hint text-xs mt-0.5">Получено: {r.actualOutput}</p>
                  )}
                </div>
              </div>
            ))}

            <p className={`mt-3 font-medium text-sm ${result.passed ? 'text-emerald-400' : 'text-red-400'}`}>
              {result.passed ? '✓ Все тесты пройдены!' : '✗ Есть ошибки — попробуй ещё раз'}
            </p>
          </>
        )}

        {!isLoading && !result && (
          <p className="text-text-hint text-xs">Нажми «Запустить» для проверки кода</p>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add apps/web/src/components/lesson/
git commit -m "feat: Monaco code editor and console output components"
```

---

### Task 9: Lesson page

**Files:**
- Create: `apps/web/src/components/lesson/TheoryPanel.tsx`
- Create: `apps/web/src/components/lesson/ProgressSteps.tsx`
- Create: `apps/web/src/app/courses/[slug]/lesson/[lessonId]/page.tsx`

- [ ] **Step 1: Create `apps/web/src/components/lesson/TheoryPanel.tsx`**

```typescript
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { XpBadge } from '@/components/gamification/XpBadge'
import { StreakBadge } from '@/components/gamification/StreakBadge'
import type { Lesson } from '@/types'

interface TheoryPanelProps {
  lesson: Lesson
  xp: number
  streak: number
}

export function TheoryPanel({ lesson, xp, streak }: TheoryPanelProps) {
  return (
    <div className="h-full overflow-y-auto p-6">
      {/* XP and streak */}
      <div className="flex gap-2 mb-5">
        <XpBadge xp={xp} />
        <StreakBadge streak={streak} />
      </div>

      <h1 className="text-lg font-semibold text-text-primary mb-5">{lesson.title}</h1>

      <div className="prose prose-sm prose-invert max-w-none
        prose-headings:text-text-primary prose-headings:font-medium
        prose-p:text-text-muted prose-p:leading-relaxed
        prose-code:text-emerald-400 prose-code:bg-bg-elevated prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-mono prose-code:text-xs
        prose-pre:bg-[#15151C] prose-pre:border prose-pre:border-border prose-pre:rounded-card
        prose-strong:text-text-primary">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{lesson.theory}</ReactMarkdown>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `apps/web/src/app/courses/[slug]/lesson/[lessonId]/page.tsx`**

```typescript
'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import type { Lesson, CodeResult } from '@/types'
import { api } from '@/lib/api'
import { TheoryPanel } from '@/components/lesson/TheoryPanel'
import { CodeEditor } from '@/components/lesson/CodeEditor'
import { ConsoleOutput } from '@/components/lesson/ConsoleOutput'
import { AchievementToast } from '@/components/gamification/AchievementToast'
import { useProgressStore } from '@/store/progressStore'
import { useAuthStore } from '@/store/authStore'

export default function LessonPage() {
  const { slug, lessonId } = useParams<{ slug: string; lessonId: string }>()
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const { totalXp, currentStreak, markComplete, addAchievement } = useProgressStore()

  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [result, setResult] = useState<CodeResult | null>(null)
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return }
    api.lessons.getById(lessonId).then(r => setLesson(r.data.data))
  }, [lessonId, isAuthenticated, router])

  const handleSubmit = async (code: string) => {
    if (!lesson) return
    setIsRunning(true)
    setResult(null)
    try {
      const res = await api.code.submit({ lessonId: lesson.id, code, language: lesson.starterCode })
      setResult(res.data.data)

      if (res.data.data.passed) {
        const progressRes = await api.progress.complete(lesson.id)
        const { xpEarned, unlockedAchievements } = progressRes.data.data
        markComplete(lesson.id, xpEarned)
        unlockedAchievements?.forEach((a: string) => addAchievement(a))
      }
    } finally {
      setIsRunning(false)
    }
  }

  if (!lesson) {
    return <div className="flex items-center justify-center h-64 text-text-muted">Загрузка урока...</div>
  }

  return (
    <>
      <div className="h-[calc(100vh-56px)] flex overflow-hidden">
        {/* Theory panel */}
        <div className="w-[42%] border-r border-border bg-bg-card overflow-hidden">
          <TheoryPanel lesson={lesson} xp={totalXp} streak={currentStreak} />
        </div>

        {/* Editor + console */}
        <div className="flex-1 flex flex-col gap-3 p-4 overflow-hidden">
          <div className="flex-1 min-h-0">
            <CodeEditor
              language={lesson.course?.language ?? 'javascript'}
              starterCode={lesson.starterCode}
              onSubmit={handleSubmit}
              isLoading={isRunning}
            />
          </div>
          <div className="h-[200px] shrink-0">
            <ConsoleOutput result={result} isLoading={isRunning} />
          </div>
        </div>
      </div>
      <AchievementToast />
    </>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add apps/web/src/
git commit -m "feat: lesson page with split theory/editor layout"
```

---

### Task 10: Auth pages

**Files:**
- Create: `apps/web/src/app/auth/login/page.tsx`
- Create: `apps/web/src/app/auth/register/page.tsx`

- [ ] **Step 1: Create `apps/web/src/app/auth/login/page.tsx`**

```typescript
'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Terminal } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const login = useAuthStore(s => s.login)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      router.push('/courses')
    } catch {
      setError('Неверный email или пароль')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
            <Terminal size={20} className="text-white" />
          </div>
        </div>

        <h1 className="text-xl font-semibold text-center text-text-primary mb-1">Войти в CodeHive</h1>
        <p className="text-sm text-center text-text-muted mb-8">Продолжи обучение с того места, где остановился</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-text-muted mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full bg-bg-card border border-border rounded-btn px-3 py-2.5 text-sm text-text-primary placeholder-text-hint focus:outline-none focus:border-accent transition-colors"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1.5">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full bg-bg-card border border-border rounded-btn px-3 py-2.5 text-sm text-text-primary placeholder-text-hint focus:outline-none focus:border-accent transition-colors"
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" variant="primary" className="w-full py-3" disabled={loading}>
            {loading ? 'Входим...' : 'Войти'}
          </Button>
        </form>

        <p className="text-center text-sm text-text-muted mt-6">
          Нет аккаунта?{' '}
          <Link href="/auth/register" className="text-accent hover:underline">Зарегистрируйся</Link>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `apps/web/src/app/auth/register/page.tsx`**

```typescript
'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Terminal } from 'lucide-react'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const register = useAuthStore(s => s.register)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) { setError('Пароль минимум 6 символов'); return }
    setLoading(true)
    try {
      await register(email, password)
      router.push('/courses')
    } catch (err: any) {
      setError(err?.response?.data?.error === 'Email already in use' ? 'Этот email уже занят' : 'Ошибка регистрации')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
            <Terminal size={20} className="text-white" />
          </div>
        </div>

        <h1 className="text-xl font-semibold text-center text-text-primary mb-1">Создать аккаунт</h1>
        <p className="text-sm text-center text-text-muted mb-8">Начни учиться бесплатно прямо сейчас</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-text-muted mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full bg-bg-card border border-border rounded-btn px-3 py-2.5 text-sm text-text-primary placeholder-text-hint focus:outline-none focus:border-accent transition-colors"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1.5">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full bg-bg-card border border-border rounded-btn px-3 py-2.5 text-sm text-text-primary placeholder-text-hint focus:outline-none focus:border-accent transition-colors"
              placeholder="минимум 6 символов"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" variant="primary" className="w-full py-3" disabled={loading}>
            {loading ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
          </Button>
        </form>

        <p className="text-center text-sm text-text-muted mt-6">
          Уже есть аккаунт?{' '}
          <Link href="/auth/login" className="text-accent hover:underline">Войти</Link>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add apps/web/src/app/auth/
git commit -m "feat: login and register pages"
```

---

### Task 11: Dashboard page

**Files:**
- Create: `apps/web/src/app/dashboard/page.tsx`

- [ ] **Step 1: Create `apps/web/src/app/dashboard/page.tsx`**

```typescript
'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { api } from '@/lib/api'
import type { UserStats } from '@/types'
import { XpBadge } from '@/components/gamification/XpBadge'
import { StreakBadge } from '@/components/gamification/StreakBadge'
import { Card } from '@/components/ui/Card'
import { Trophy, BookOpen, Flame } from 'lucide-react'

const ACHIEVEMENT_LABELS: Record<string, string> = {
  FIRST_LESSON: 'Первый урок',  FIRST_COURSE: 'Первый курс',
  STREAK_7: 'Серия 7 дней',     STREAK_30: 'Серия 30 дней',
  XP_100: '100 XP',             XP_1000: '1000 XP',
}

export default function DashboardPage() {
  const { isAuthenticated, user } = useAuthStore()
  const router = useRouter()
  const [stats, setStats] = useState<UserStats | null>(null)

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return }
    api.me.stats().then(r => setStats(r.data.data))
  }, [isAuthenticated, router])

  if (!stats) return <div className="flex items-center justify-center h-64 text-text-muted">Загрузка...</div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-semibold text-text-primary mb-1">Прогресс</h1>
      <p className="text-text-muted text-sm mb-8">{user?.email}</p>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {[
          { icon: <Flame size={18} className="text-accent" />, value: stats.totalXp, label: 'Всего XP' },
          { icon: <Flame size={18} className="text-accent" />, value: stats.currentStreak, label: 'Текущая серия' },
          { icon: <BookOpen size={18} className="text-blue-400" />, value: stats.completedLessons, label: 'Уроков пройдено' },
          { icon: <Trophy size={18} className="text-amber-400" />, value: stats.achievements.length, label: 'Достижений' },
        ].map(s => (
          <Card key={s.label} className="text-center py-5">
            <div className="flex justify-center mb-2">{s.icon}</div>
            <p className="text-2xl font-semibold text-text-primary">{s.value}</p>
            <p className="text-xs text-text-hint mt-1">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Achievements */}
      {stats.achievements.length > 0 && (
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
```

- [ ] **Step 2: Commit**

```bash
git add apps/web/src/app/dashboard/
git commit -m "feat: dashboard page with stats and achievements"
```

---

**Phase 3 complete.** Full smoke test:

```bash
# Terminal 1 — API
cd apps/api && pnpm dev

# Terminal 2 — Web
cd apps/web && pnpm dev
```

**Verify these flows manually:**

1. `http://localhost:3000` — landing page renders with mascot and coral CTA
2. `/auth/register` — register a test user, redirects to `/courses`
3. `/courses` — grid of 20 course cards with category filter
4. `/courses/javascript` — course overview with lesson list
5. `/courses/javascript/lesson/<id>` — split layout: theory left, Monaco editor right
6. Write `console.log("ok")` in editor, click Run → console shows result
7. `/dashboard` — XP, streak, achievements display

---

## All three plans in order

| Plan | File | Focus |
|---|---|---|
| Phase 1 | `2026-06-27-phase-1-foundation.md` | Monorepo, DB schema, seeds, Tailwind dark config |
| Phase 2 | `2026-06-27-phase-2-backend.md` | Fastify REST API, auth, courses, progress, gamification, Judge0 |
| Phase 3 | `2026-06-27-phase-3-frontend.md` | Next.js landing, catalog, lesson editor, auth, dashboard |
