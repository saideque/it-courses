'use client'
import { useState } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Terminal } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.auth.forgot(email)
      setSent(true)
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

        <h1 className="text-xl font-semibold text-center text-text-primary mb-1">Сброс пароля</h1>
        <p className="text-sm text-center text-text-muted mb-8">Введите email — пришлём ссылку для сброса</p>

        {sent ? (
          <div className="rounded-card border border-border bg-bg-card px-4 py-5 text-center text-sm text-text-muted">
            Если такой email зарегистрирован, мы отправили на него ссылку для сброса пароля.
            Проверьте почту.
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label className="block text-xs text-text-muted mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-bg-card border border-border rounded-btn px-3 py-2.5 text-sm text-text-primary placeholder-text-hint focus:outline-none focus:border-accent transition-colors"
                placeholder="you@example.com"
              />
            </div>
            <Button type="submit" variant="primary" className="w-full py-3" disabled={loading}>
              {loading ? 'Отправляем...' : 'Отправить ссылку'}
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
