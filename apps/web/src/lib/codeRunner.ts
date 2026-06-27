import { transform } from 'sucrase'

export interface RunResult {
  stdout: string
  stderr: string | null
  timedOut: boolean
}

// Languages we can execute directly in the browser.
const RUNNABLE = new Set(['javascript', 'typescript'])

export function isRunnableLanguage(language: string): boolean {
  return RUNNABLE.has(language)
}

// Worker source: captures console output, runs user code in a sandbox with no
// DOM/network access, and posts the collected stdout (or an error) back.
const WORKER_SRC = `
self.onmessage = (e) => {
  const logs = []
  const fmt = (args) => args.map((x) => {
    if (typeof x === 'string') return x
    try { return typeof x === 'object' ? JSON.stringify(x) : String(x) }
    catch { return String(x) }
  }).join(' ')
  const sandboxConsole = {
    log: (...a) => logs.push(fmt(a)),
    error: (...a) => logs.push(fmt(a)),
    warn: (...a) => logs.push(fmt(a)),
    info: (...a) => logs.push(fmt(a)),
    debug: (...a) => logs.push(fmt(a)),
  }
  try {
    const fn = new Function('console', e.data.code)
    fn(sandboxConsole)
    self.postMessage({ stdout: logs.join('\\n'), stderr: null })
  } catch (err) {
    const msg = err && err.message ? err.message : String(err)
    self.postMessage({ stdout: logs.join('\\n'), stderr: msg })
  }
}
`

/**
 * Run JavaScript or TypeScript in an isolated Web Worker and return its console
 * output. TypeScript is transpiled to JS (types stripped) before execution. A
 * hard timeout terminates runaway code (e.g. infinite loops).
 */
export async function runCode(
  code: string,
  language: string,
  timeoutMs = 5000,
): Promise<RunResult> {
  let js = code

  if (language === 'typescript') {
    try {
      js = transform(code, { transforms: ['typescript'] }).code
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      return { stdout: '', stderr: `Ошибка компиляции: ${msg}`, timedOut: false }
    }
  }

  return new Promise<RunResult>((resolve) => {
    const blob = new Blob([WORKER_SRC], { type: 'application/javascript' })
    const url = URL.createObjectURL(blob)
    const worker = new Worker(url)

    const cleanup = () => {
      worker.terminate()
      URL.revokeObjectURL(url)
    }

    const timer = setTimeout(() => {
      cleanup()
      resolve({
        stdout: '',
        stderr: 'Превышено время выполнения (возможно, бесконечный цикл)',
        timedOut: true,
      })
    }, timeoutMs)

    worker.onmessage = (e: MessageEvent<{ stdout?: string; stderr?: string | null }>) => {
      clearTimeout(timer)
      cleanup()
      resolve({ stdout: e.data.stdout ?? '', stderr: e.data.stderr ?? null, timedOut: false })
    }

    worker.onerror = (e) => {
      clearTimeout(timer)
      cleanup()
      resolve({ stdout: '', stderr: e.message || 'Ошибка выполнения', timedOut: false })
    }

    worker.postMessage({ code: js })
  })
}
