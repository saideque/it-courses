'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { apiErrorMessage } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Terminal } from 'lucide-react'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  // Read the token from the URL after mount (SSR renders no token, then the
  // client fills it in — avoids a hydration mismatch and the Suspense rule).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional post-mount client-only read
    setToken(new URLSearchParams(window.location.search).get('token') ?? '')
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.auth.reset(token, password)
      setDone(true)
      setTimeout(() => router.push('/auth/login'), 1800)
    } catch (err) {
      setError(apiErrorMessage(err, 'Не удалось сбросить пароль'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
            <Terminal size={20} className="text-white" />
          </div>
        </div>

        <h1 className="text-xl font-semibold text-center text-text-primary mb-1">Новый пароль</h1>
        <p className="text-sm text-center text-text-muted mb-8">Придумайте новый пароль для входа</p>

        {done ? (
          <div className="rounded-card border border-emerald-500/30 bg-emerald-500/10 px-4 py-5 text-center text-sm text-emerald-300">
            Пароль изменён. Перенаправляем на страницу входа…
          </div>
        ) : !token ? (
          <div className="rounded-card border border-border bg-bg-card px-4 py-5 text-center text-sm text-text-muted">
            Ссылка недействительна. Запросите сброс заново.
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label className="block text-xs text-text-muted mb-1.5">Новый пароль</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full bg-bg-card border border-border rounded-btn px-3 py-2.5 text-sm text-text-primary placeholder-text-hint focus:outline-none focus:border-accent transition-colors"
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <Button type="submit" variant="primary" className="w-full py-3" disabled={loading}>
              {loading ? 'Сохраняем...' : 'Сбросить пароль'}
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-text-muted mt-6">
          <Link href="/auth/login" className="text-accent hover:underline">Вернуться ко входу</Link>
        </p>
      </div>
    </div>
  )
}
