'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { api } from '@/lib/api'
import { apiErrorMessage } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'

export function UpgradeButton() {
  const router = useRouter()
  const { isAuthenticated, hasHydrated } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClick = async () => {
    // Not logged in → send to login, then back to /premium.
    if (hasHydrated && !isAuthenticated) {
      router.push('/auth/login?next=/premium')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await api.billing.checkout()
      window.location.href = res.data.data.url
    } catch (err) {
      setError(apiErrorMessage(err, 'Не удалось начать оплату. Попробуйте позже.'))
      setLoading(false)
    }
  }

  return (
    <div>
      <Button
        variant="primary"
        size="md"
        className="px-8 py-3 text-base"
        onClick={handleClick}
        disabled={loading}
      >
        {loading ? 'Переход к оплате…' : 'Оформить Premium'}
      </Button>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
    </div>
  )
}
