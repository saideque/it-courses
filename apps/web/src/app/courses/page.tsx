'use client'
import { useEffect, useState } from 'react'
import type { Course } from '@/types'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { CourseCard } from '@/components/courses/CourseCard'
import { FilterBar } from '@/components/courses/FilterBar'
import { Search } from 'lucide-react'

// Progress-status chips (only useful when signed in — guests have no progress).
const PROGRESS_OPTIONS = [
  { value: '', label: 'Все' },
  { value: 'in-progress', label: 'В процессе' },
  { value: 'completed', label: 'Пройденные' },
]

export default function CoursesPage() {
  const { isAuthenticated, hasHydrated } = useAuthStore()
  const [courses, setCourses] = useState<Course[]>([])
  const [filter, setFilter] = useState('')
  const [progressFilter, setProgressFilter] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.courses.list().then(r => setCourses(r.data.data))
  }, [])

  const authed = hasHydrated && isAuthenticated

  const q = search.trim().toLowerCase()
  const visible = courses.filter(c => {
    const matchesCategory = filter ? c.category === filter : true
    const matchesSearch = q
      ? c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
      : true
    const done = c.completedLessons ?? 0
    const matchesProgress =
      progressFilter === 'in-progress' ? done > 0 && done < c.lessonCount
      : progressFilter === 'completed' ? c.lessonCount > 0 && done >= c.lessonCount
      : true
    return matchesCategory && matchesSearch && matchesProgress
  })

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-semibold text-text-primary mb-2">Курсы</h1>
      <p className="text-text-muted mb-8">{courses.length} курсов · изучай в любом порядке</p>

      <div className="relative mb-5 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-hint" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по курсам..."
          className="w-full bg-bg-card border border-border rounded-btn pl-9 pr-3 py-2.5 text-sm text-text-primary placeholder-text-hint focus:outline-none focus:border-accent transition-colors"
        />
      </div>

      <FilterBar active={filter} onChange={setFilter} className={authed ? 'mb-3' : 'mb-8'} />
      {authed && (
        <FilterBar
          active={progressFilter}
          onChange={setProgressFilter}
          options={PROGRESS_OPTIONS}
          className="mb-8"
        />
      )}

      {visible.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {visible.map(c => <CourseCard key={c.id} course={c} />)}
        </div>
      ) : (
        <p className="text-text-muted text-sm py-12 text-center">
          {progressFilter === 'in-progress' && !search
            ? 'Нет курсов в процессе — открой любой курс и начни первый урок!'
            : progressFilter === 'completed' && !search
            ? 'Пока нет пройденных курсов — всё впереди!'
            : `Ничего не найдено${search ? ` по запросу «${search}»` : ''}.`}
        </p>
      )}
    </div>
  )
}
