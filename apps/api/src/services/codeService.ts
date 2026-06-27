import axios from 'axios'
import { prisma } from '../lib/prisma'
import type { CodeResult, TestResult } from '@it-courses/shared'

// Judge0 language IDs
const LANGUAGE_IDS: Record<string, number> = {
  javascript: 63,   // Node.js 12
  typescript: 74,   // TypeScript
  python: 71,       // Python 3
  java: 62,         // Java OpenJDK 13
  cpp: 54,          // C++ GCC 9.2
  sql: 82,          // SQLite 3
  bash: 46,         // Bash
}

async function judge0Submit(sourceCode: string, languageId: number, stdin: string): Promise<string | null> {
  const { data } = await axios.post(
    `${process.env.JUDGE0_API_URL}/submissions?base64_encoded=false&wait=true`,
    { source_code: sourceCode, language_id: languageId, stdin },
    {
      headers: {
        'X-RapidAPI-Key': process.env.JUDGE0_API_KEY ?? '',
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    }
  )
  return data.stdout?.trim() ?? null
}

export const codeService = {
  async submit(lessonId: string, code: string, language: string): Promise<CodeResult> {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { testCases: { orderBy: { order: 'asc' } } },
    })
    if (!lesson) throw new Error('LESSON_NOT_FOUND')

    const languageId = LANGUAGE_IDS[language] ?? 63
    const results: TestResult[] = []
    let allPassed = true

    for (const tc of lesson.testCases) {
      let actualOutput: string | null = null
      try {
        actualOutput = await judge0Submit(code, languageId, '')
      } catch {
        actualOutput = null
      }

      const passed = actualOutput?.trim() === tc.expectedOutput.trim()
      if (!passed) allPassed = false
      results.push({ testCaseId: tc.id, description: tc.description, passed, actualOutput })
    }

    return { passed: allPassed, results, stdout: null, stderr: null, compileOutput: null }
  },
}
