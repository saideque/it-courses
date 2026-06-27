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
