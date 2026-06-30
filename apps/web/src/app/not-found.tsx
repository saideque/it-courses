import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { BitMascot } from '@/components/mascot/BitMascot'

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <BitMascot className="w-24 h-28 mb-6 opacity-80" />
      <h1 className="text-5xl font-bold text-text-primary mb-2">404</h1>
      <p className="text-text-muted mb-8 max-w-sm">
        Bit обыскал весь код, но такой страницы не нашёл.
      </p>
      <div className="flex gap-3">
        <Link href="/">
          <Button variant="primary" size="md">На главную</Button>
        </Link>
        <Link href="/courses">
          <Button variant="outline" size="md">К курсам</Button>
        </Link>
      </div>
    </div>
  )
}
