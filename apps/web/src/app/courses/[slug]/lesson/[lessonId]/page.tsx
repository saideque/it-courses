'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import type { Lesson, CodeResult, Course } from '@/types'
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
  const [courseLanguage, setCourseLanguage] = useState<string>('javascript')
  const [result, setResult] = useState<CodeResult | null>(null)
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return }

    // Fetch lesson and course in parallel to get correct language
    Promise.all([
      api.lessons.getById(lessonId),
      api.courses.getBySlug(slug),
    ]).then(([lessonRes, courseRes]) => {
      setLesson(lessonRes.data.data)
      setCourseLanguage(courseRes.data.data.language)
    })
  }, [lessonId, slug, isAuthenticated, router])

  const handleSubmit = async (code: string) => {
    if (!lesson) return
    setIsRunning(true)
    setResult(null)
    try {
      const res = await api.code.submit({ lessonId: lesson.id, code, language: courseLanguage })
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
              language={courseLanguage}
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
