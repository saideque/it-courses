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
          <Badge variant={course.difficulty.toLowerCase() as 'beginner' | 'intermediate' | 'advanced'}>{DIFFICULTY_LABEL[course.difficulty]}</Badge>
        </div>
      </div>
    </Link>
  )
}
