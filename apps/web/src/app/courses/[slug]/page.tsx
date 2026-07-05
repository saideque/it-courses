'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import type { Course, Lesson } from '@/types'
import { api } from '@/lib/api'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { BookOpen, Lock, ArrowRight, CheckCircle2 } from 'lucide-react'

const DIFFICULTY_LABEL: Record<string, string> = {
  BEGINNER: 'Начальный', INTERMEDIATE: 'Средний', ADVANCED: 'Продвинутый',
}

type CourseWithLessons = Course & { lessons: Lesson[] }

export default function CourseOverviewPage() {
  const { slug } = useParams<{ slug: string }>()
  const [course, setCourse] = useState<CourseWithLessons | null>(null)

  useEffect(() => {
    api.courses.getBySlug(slug).then(r => setCourse(r.data.data))
  }, [slug])

  if (!course) {
    return <div className="flex items-center justify-center h-64 text-text-muted">Загрузка курса...</div>
  }

  const lessons = course.lessons ?? []
  const completedCount = lessons.filter((l) => l.completed).length
  const total = lessons.length
  const progressPct = total > 0 ? (completedCount / total) * 100 : 0
  // Resume at the first unfinished lesson, or start from the beginning.
  const resumeLesson = lessons.find((l) => !l.completed) ?? lessons[0]
  const ctaLabel = completedCount === 0 ? 'Начать курс'
    : completedCount === total ? 'Пройти заново'
    : 'Продолжить'

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex items-start gap-5 mb-8">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
          style={{ background: `${course.iconColor}20` }}
        >
          <div className="w-9 h-9 rounded-xl" style={{ background: course.iconColor }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h1 className="text-2xl font-semibold text-text-primary">{course.title}</h1>
            {course.isPremium
              ? <Badge variant="premium"><Lock size={10} className="mr-1" />Premium</Badge>
              : <Badge variant="free">Бесплатно</Badge>
            }
            <Badge variant={course.difficulty.toLowerCase() as 'beginner' | 'intermediate' | 'advanced'}>
              {DIFFICULTY_LABEL[course.difficulty]}
            </Badge>
          </div>
          <p className="text-text-muted leading-relaxed">{course.description}</p>
        </div>
      </div>

      {/* Progress + CTA */}
      {total > 0 && (
        <div className="mb-10 space-y-4">
          {completedCount > 0 && (
            <div className="max-w-xs">
              <div className="flex justify-between text-xs text-text-hint mb-1.5">
                <span>Прогресс</span>
                <span className="tabular-nums">{completedCount}/{total}</span>
              </div>
              <ProgressBar value={progressPct} />
            </div>
          )}
          {resumeLesson && (
            <Link href={`/courses/${slug}/lesson/${resumeLesson.id}`}>
              <Button variant="primary" size="md" className="gap-2">
                {ctaLabel} <ArrowRight size={15} />
              </Button>
            </Link>
          )}
        </div>
      )}

      {/* Lessons list */}
      <div>
        <h2 className="text-base font-medium text-text-primary mb-4 flex items-center gap-2">
          <BookOpen size={16} className="text-text-muted" />
          Уроки · {total}
        </h2>
        <div className="space-y-2">
          {lessons.map((lesson, idx) => (
            <Link
              key={lesson.id}
              href={`/courses/${slug}/lesson/${lesson.id}`}
              className="flex items-center gap-4 bg-bg-card border border-border rounded-card px-4 py-3 hover:border-border-strong transition-colors group"
            >
              <span className="w-6 flex justify-end shrink-0">
                {lesson.completed
                  ? <CheckCircle2 size={16} className="text-emerald-400" />
                  : <span className="text-xs text-text-hint tabular-nums">{idx + 1}</span>}
              </span>
              <span className="flex-1 text-sm text-text-primary group-hover:text-accent transition-colors">{lesson.title}</span>
              <div className="flex items-center gap-2">
                {lesson.isPremium && <Badge variant="premium"><Lock size={9} className="mr-1" />Premium</Badge>}
                <span className="text-xs text-text-hint">{lesson.xpReward} XP</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
