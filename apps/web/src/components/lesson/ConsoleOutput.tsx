import type { CodeResult } from '@/types'
import { CheckCircle2, XCircle } from 'lucide-react'

interface ConsoleOutputProps {
  result: CodeResult | null
  isLoading: boolean
}

export function ConsoleOutput({ result, isLoading }: ConsoleOutputProps) {
  return (
    <div className="bg-[#16161E] border border-border rounded-card overflow-hidden">
      <div className="px-4 py-2 border-b border-border bg-bg-elevated">
        <span className="text-xs text-text-muted">Вывод</span>
      </div>

      <div className="p-4 min-h-[120px] font-mono text-sm">
        {isLoading && <p className="text-text-muted animate-pulse">Выполнение...</p>}

        {!isLoading && result && (
          <>
            {result.results.map(r => (
              <div key={r.testCaseId} className="flex items-start gap-2 mb-2">
                {r.passed
                  ? <CheckCircle2 size={15} className="text-emerald-400 mt-0.5 shrink-0" />
                  : <XCircle size={15} className="text-red-400 mt-0.5 shrink-0" />
                }
                <div>
                  <span className={r.passed ? 'text-emerald-400' : 'text-red-400'}>{r.description}</span>
                  {!r.passed && r.actualOutput && (
                    <p className="text-text-hint text-xs mt-0.5">Получено: {r.actualOutput}</p>
                  )}
                </div>
              </div>
            ))}

            <p className={`mt-3 font-medium text-sm ${result.passed ? 'text-emerald-400' : 'text-red-400'}`}>
              {result.passed ? '✓ Все тесты пройдены!' : '✗ Есть ошибки — попробуй ещё раз'}
            </p>
          </>
        )}

        {!isLoading && !result && (
          <p className="text-text-hint text-xs">Нажми «Запустить» для проверки кода</p>
        )}
      </div>
    </div>
  )
}
