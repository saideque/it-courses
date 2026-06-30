'use client'
import { useEffect, useState } from 'react'
import type { Course } from '@/types'
import { api } from '@/lib/api'
import { CourseCard } from '@/components/courses/CourseCard'
import { FilterBar } from '@/components/courses/FilterBar'
import { Search } from 'lucide-react'

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.courses.list().then(r => setCourses(r.data.data))
  }, [])

  const q = search.trim().toLowerCase()
  const visible = courses.filter(c => {
    const matchesCategory = filter ? c.category === filter : true
    const matchesSearch = q
      ? c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
      : true
    return matchesCategory && matchesSearch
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

      <FilterBar active={filter} onChange={setFilter} />

      {visible.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {visible.map(c => <CourseCard key={c.id} course={c} />)}
        </div>
      ) : (
        <p className="text-text-muted text-sm py-12 text-center">
          Ничего не найдено{search ? ` по запросу «${search}»` : ''}.
        </p>
      )}
    </div>
  )
}
