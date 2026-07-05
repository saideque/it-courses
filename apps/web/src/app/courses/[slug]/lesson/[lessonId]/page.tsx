'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import type { Lesson, CodeResult } from '@/types'
import { api } from '@/lib/api'
import { apiErrorMessage } from '@/lib/utils'
import { TheoryPanel } from '@/components/lesson/TheoryPanel'
import { CodeEditor } from '@/components/lesson/CodeEditor'
import { ConsoleOutput } from '@/components/lesson/ConsoleOutput'
import { AchievementToast } from '@/components/gamification/AchievementToast'
import { Button } from '@/components/ui/Button'
import { useProgressStore } from '@/store/progressStore'
import { useAuthStore } from '@/store/authStore'
import { runCode, isRunnableLanguage } from '@/lib/codeRunner'
import { ChevronLeft, ChevronRight, ArrowLeft, ArrowRight } from 'lucide-react'

type NavLesson = { id: string; title: string }

export default function LessonPage() {
  const { slug, lessonId } = useParams<{ slug: string; lessonId: string }>()
  const router = useRouter()
  const { isAuthenticated, hasHydrated } = useAuthStore()
  const { totalXp, currentStreak, markComplete, addAchievement } = useProgressStore()

  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [courseLanguage, setCourseLanguage] = useState<string>('javascript')
  const [lessons, setLessons] = useState<NavLesson[]>([])
  const [result, setResult] = useState<CodeResult | null>(null)
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    if (!hasHydrated) return // wait until persisted auth state is restored
    if (!isAuthenticated) { router.push('/auth/login'); return }

    // Fetch lesson and course in parallel: course gives us the language and the
    // ordered lesson list for prev/next navigation.
    Promise.all([
      api.lessons.getById(lessonId),
      api.courses.getBySlug(slug),
    ]).then(([lessonRes, courseRes]) => {
      setResult(null) // clear the previous lesson's result once new data lands
      setLesson(lessonRes.data.data)
      setCourseLanguage(courseRes.data.data.language)
      setLessons(courseRes.data.data.lessons.map((l) => ({ id: l.id, title: l.title })))
    })
  }, [lessonId, slug, isAuthenticated, hasHydrated, router])

  const currentIndex = lessons.findIndex((l) => l.id === lessonId)
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null
  const nextLesson = currentIndex >= 0 && currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null
  const goTo = (id: string) => router.push(`/courses/${slug}/lesson/${id}`)

  const handleSubmit = async (code: string) => {
    if (!lesson) return
    setIsRunning(true)
    setResult(null)
    try {
      // STDOUT tests need the code's output; CONTAINS tests (HTML/CSS) only
      // inspect the source, so we run only when at least one test needs it.
      const needsRun = lesson.testCases.some((tc) => tc.checkType === 'STDOUT')

      let stdout = ''
      let stderr: string | null = null

      if (needsRun) {
        if (isRunnableLanguage(courseLanguage)) {
          // JS/TS run in the browser — instant, no server round-trip.
          const run = await runCode(code, courseLanguage)
          stdout = run.stdout
          stderr = run.stderr
        } else {
          // Everything else runs server-side on Piston.
          try {
            const res = await api.code.run({ code, language: courseLanguage })
            stdout = res.data.data.stdout
            stderr = res.data.data.stderr || null
          } catch (err) {
            stderr = apiErrorMessage(err, 'Сервис запуска кода недоступен')
          }
        }
      }

      const out = stdout.trim()
      // CONTAINS is whitespace- and case-insensitive so "display: flex" and
      // "display:flex" (or "<A HREF") both match what the lesson expects.
      const stripWs = (s: string) => s.replace(/\s+/g, '').toLowerCase()
      const normalizedSrc = stripWs(code)
      const results = lesson.testCases.map((tc) => {
        if (tc.checkType === 'CONTAINS') {
          const passed = normalizedSrc.includes(stripWs(tc.expectedOutput))
          return {
            testCaseId: tc.id,
            description: tc.description,
            passed,
            actualOutput: passed ? null : 'нужный фрагмент не найден в коде',
          }
        }
        const passed = !stderr && out === tc.expectedOutput.trim()
        return {
          testCaseId: tc.id,
          description: tc.description,
          passed,
          actualOutput: stderr ?? out,
        }
      })

      const passed = results.length > 0 && results.every((r) => r.passed)
      setResult({ passed, results, stdout: stdout || null, stderr, compileOutput: null })

      // XP and streak are awarded server-side.
      if (passed) {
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
      <div className="h-[calc(100vh-56px)] flex flex-col overflow-hidden">
        {/* Lesson nav bar */}
        <div className="flex items-center justify-between px-4 h-11 border-b border-border bg-bg-card shrink-0">
          <Link
            href={`/courses/${slug}`}
            className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-primary transition-colors"
          >
            <ArrowLeft size={14} /> К курсу
          </Link>
          <span className="text-xs text-text-hint tabular-nums">
            {currentIndex >= 0 ? `Урок ${currentIndex + 1} из ${lessons.length}` : ''}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => prevLesson && goTo(prevLesson.id)}
              disabled={!prevLesson}
              className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Предыдущий урок"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => nextLesson && goTo(nextLesson.id)}
              disabled={!nextLesson}
              className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Следующий урок"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Split: theory | editor+console */}
        <div className="flex-1 flex overflow-hidden">
          <div className="w-[42%] border-r border-border bg-bg-card overflow-hidden">
            <TheoryPanel lesson={lesson} xp={totalXp} streak={currentStreak} />
          </div>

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

            {/* On success: continue to the next lesson (or finish the course). */}
            {result?.passed && (
              <div className="shrink-0 flex justify-end animate-slide-in-right">
                {nextLesson ? (
                  <Button variant="primary" size="md" className="gap-2" onClick={() => goTo(nextLesson.id)}>
                    Следующий урок <ArrowRight size={15} />
                  </Button>
                ) : (
                  <Link href={`/courses/${slug}`}>
                    <Button variant="primary" size="md" className="gap-2">
                      Курс пройден! К обзору <ArrowRight size={15} />
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <AchievementToast />
    </>
  )
}
