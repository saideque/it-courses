'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Terminal } from 'lucide-react'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const register = useAuthStore(s => s.register)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) { setError('Пароль минимум 6 символов'); return }
    setLoading(true)
    try {
      await register(email, password)
      router.push('/courses')
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } }
      setError(axiosErr?.response?.data?.error === 'Email already in use' ? 'Этот email уже занят' : 'Ошибка регистрации')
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

        <h1 className="text-xl font-semibold text-center text-text-primary mb-1">Создать аккаунт</h1>
        <p className="text-sm text-center text-text-muted mb-8">Начни учиться бесплатно прямо сейчас</p>

        <form onSubmit={e => void handleSubmit(e)} className="space-y-4">
          <div>
            <label className="block text-xs text-text-muted mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full bg-bg-card border border-border rounded-btn px-3 py-2.5 text-sm text-text-primary placeholder-text-hint focus:outline-none focus:border-accent transition-colors"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1.5">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full bg-bg-card border border-border rounded-btn px-3 py-2.5 text-sm text-text-primary placeholder-text-hint focus:outline-none focus:border-accent transition-colors"
              placeholder="минимум 6 символов"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" variant="primary" className="w-full py-3" disabled={loading}>
            {loading ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
          </Button>
        </form>

        <p className="text-center text-sm text-text-muted mt-6">
          Уже есть аккаунт?{' '}
          <Link href="/auth/login" className="text-accent hover:underline">Войти</Link>
        </p>
      </div>
    </div>
  )
}
