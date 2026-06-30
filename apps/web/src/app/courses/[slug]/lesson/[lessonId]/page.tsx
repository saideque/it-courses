'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import type { Lesson, CodeResult } from '@/types'
import { api } from '@/lib/api'
import { apiErrorMessage } from '@/lib/utils'
import { TheoryPanel } from '@/components/lesson/TheoryPanel'
import { CodeEditor } from '@/components/lesson/CodeEditor'
import { ConsoleOutput } from '@/components/lesson/ConsoleOutput'
import { AchievementToast } from '@/components/gamification/AchievementToast'
import { useProgressStore } from '@/store/progressStore'
import { useAuthStore } from '@/store/authStore'
import { runCode, isRunnableLanguage } from '@/lib/codeRunner'

export default function LessonPage() {
  const { slug, lessonId } = useParams<{ slug: string; lessonId: string }>()
  const router = useRouter()
  const { isAuthenticated, hasHydrated } = useAuthStore()
  const { totalXp, currentStreak, markComplete, addAchievement } = useProgressStore()

  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [courseLanguage, setCourseLanguage] = useState<string>('javascript')
  const [result, setResult] = useState<CodeResult | null>(null)
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    if (!hasHydrated) return // wait until persisted auth state is restored
    if (!isAuthenticated) { router.push('/auth/login'); return }

    // Fetch lesson and course in parallel to get correct language
    Promise.all([
      api.lessons.getById(lessonId),
      api.courses.getBySlug(slug),
    ]).then(([lessonRes, courseRes]) => {
      setLesson(lessonRes.data.data)
      setCourseLanguage(courseRes.data.data.language)
    })
  }, [lessonId, slug, isAuthenticated, hasHydrated, router])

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
