import { prisma } from '../lib/prisma'
import { pistonService } from './pistonService'
import type { CodeResult, TestResult } from '@it-courses/shared'

function normalize(s: string): string {
  return s.replace(/\r\n/g, '\n').trim()
}

// CONTAINS checks ignore whitespace and case so markup/CSS spacing doesn't matter.
function stripWs(s: string): string {
  return s.replace(/\s+/g, '').toLowerCase()
}

export const codeService = {
  /**
   * Server-side grading: run the submitted code once on Piston, then evaluate
   * each test case by its checkType (STDOUT compares output, CONTAINS checks
   * the source for a required pattern).
   */
  async submit(lessonId: string, code: string, language: string): Promise<CodeResult> {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { testCases: { orderBy: { order: 'asc' } } },
    })
    if (!lesson) throw new Error('LESSON_NOT_FOUND')

    const needsRun = lesson.testCases.some((tc) => tc.checkType === 'STDOUT')

    let stdout = ''
    let stderr = ''
    if (needsRun) {
      try {
        const run = await pistonService.execute({ code, language })
        stdout = run.stdout
        stderr = run.stderr
      } catch (err) {
        stderr = err instanceof Error ? err.message : 'Execution failed'
      }
    }

    const results: TestResult[] = []
    let allPassed = true

    for (const tc of lesson.testCases) {
      let passed: boolean
      let actualOutput: string | null

      if (tc.checkType === 'CONTAINS') {
        passed = stripWs(code).includes(stripWs(tc.expectedOutput))
        actualOutput = passed ? null : 'паттерн не найден в коде'
      } else {
        passed = !stderr && normalize(stdout) === normalize(tc.expectedOutput)
        actualOutput = stderr || stdout
      }

      if (!passed) allPassed = false
      results.push({ testCaseId: tc.id, description: tc.description, passed, actualOutput })
    }

    return {
      passed: allPassed,
      results,
      stdout: stdout || null,
      stderr: stderr || null,
      compileOutput: null,
    }
  },
}
