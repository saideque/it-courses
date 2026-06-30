'use client'
import { useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { BitMascot } from '@/components/mascot/BitMascot'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <BitMascot className="w-24 h-28 mb-6 opacity-80" />
      <h1 className="text-2xl font-semibold text-text-primary mb-2">Что-то пошло не так</h1>
      <p className="text-text-muted mb-8 max-w-sm">
        Произошла непредвиденная ошибка. Попробуйте обновить страницу.
      </p>
      <Button variant="primary" size="md" onClick={() => reset()}>Попробовать снова</Button>
    </div>
  )
}
