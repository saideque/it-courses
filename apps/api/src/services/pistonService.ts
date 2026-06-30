import axios from 'axios'
import type { CodeRunResult } from '@it-courses/shared'

const PISTON = process.env.PISTON_URL ?? 'http://localhost:2000'

// Course language → Piston language name.
const LANG_MAP: Record<string, string> = {
  python: 'python',
  java: 'java',
  cpp: 'c++',
  sql: 'sqlite3',
  bash: 'bash',
  javascript: 'javascript',
  typescript: 'typescript',
  nodejs: 'javascript',
}

// Source file name Piston expects per language.
function fileFor(lang: string): string {
  switch (lang) {
    case 'python': return 'main.py'
    case 'java': return 'Main.java'
    case 'c++': return 'main.cpp'
    case 'sqlite3': return 'main.sql'
    case 'bash': return 'main.sh'
    case 'typescript': return 'main.ts'
    case 'javascript': return 'main.js'
    default: return 'main.txt'
  }
}

// language name (or alias) → installed version, fetched once from Piston.
let runtimeCache: Record<string, string> | null = null

async function resolveVersion(pistonLang: string): Promise<string> {
  if (!runtimeCache) {
    const { data } = await axios.get(`${PISTON}/api/v2/runtimes`, { timeout: 5000 })
    runtimeCache = {}
    for (const rt of data as Array<{ language: string; version: string; aliases?: string[] }>) {
      runtimeCache[rt.language] = rt.version
      for (const alias of rt.aliases ?? []) runtimeCache[alias] = rt.version
    }
  }
  const version = runtimeCache[pistonLang]
  if (!version) throw new Error(`PISTON_LANG_UNAVAILABLE:${pistonLang}`)
  return version
}

export const pistonService = {
  /** Run code on Piston and return raw stdout/stderr/exit code. */
  async execute(opts: { code: string; language: string; stdin?: string }): Promise<CodeRunResult> {
    const pistonLang = LANG_MAP[opts.language] ?? opts.language
    const version = await resolveVersion(pistonLang)

    const { data } = await axios.post(
      `${PISTON}/api/v2/execute`,
      {
        language: pistonLang,
        version,
        files: [{ name: fileFor(pistonLang), content: opts.code }],
        stdin: opts.stdin ?? '',
        // Piston caps run_timeout at 3000ms and compile_timeout at 10000ms by default.
        run_timeout: 3000,
        compile_timeout: 10000,
      },
      { timeout: 20000 },
    )

    const run = data.run ?? {}
    const compileErr = data.compile?.stderr ?? ''
    return {
      stdout: run.stdout ?? '',
      stderr: compileErr || run.stderr || '',
      code: run.code ?? 0,
    }
  },
}
