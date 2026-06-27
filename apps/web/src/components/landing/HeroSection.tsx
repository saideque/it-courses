import Link from 'next/link'
import { BitMascot } from '@/components/mascot/BitMascot'
import { Button } from '@/components/ui/Button'
import { Flame } from 'lucide-react'

export function HeroSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 pt-16 pb-12 grid md:grid-cols-2 gap-12 items-center">
      <div>
        <div className="inline-flex items-center gap-1.5 bg-accent/10 border border-accent/20 text-accent text-xs font-medium px-3 py-1 rounded-full mb-6">
          <Flame size={12} />
          <span>20+ курсов · бесплатно</span>
        </div>

        <h1 className="text-4xl md:text-5xl font-semibold text-text-primary leading-tight mb-4">
          Учись программировать —<br />
          <span className="text-accent">весело и бесплатно</span>
        </h1>

        <p className="text-text-muted text-lg leading-relaxed mb-8">
          HTML, CSS, JavaScript, TypeScript, React, Angular, Node.js и ещё 13 языков.
          Пиши реальный код прямо в браузере.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link href="/auth/register">
            <Button size="md" variant="primary" className="px-7 py-3 text-base">
              Начать бесплатно
            </Button>
          </Link>
          <Link href="/courses">
            <Button size="md" variant="outline" className="px-7 py-3 text-base">
              Смотреть курсы
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex justify-center">
        <BitMascot className="w-52 h-60" />
      </div>
    </section>
  )
}
