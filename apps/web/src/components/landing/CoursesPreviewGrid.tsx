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
