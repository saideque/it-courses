import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { CheckCircle2, Lock } from 'lucide-react'

const FEATURES = [
  'Доступ ко всем Premium-курсам',
  'Приоритетная поддержка',
  'Сертификаты о прохождении',
  'Эксклюзивные практические проекты',
  'Разбор задач с ментором',
]

export default function PremiumPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="inline-flex justify-center mb-6">
        <Badge variant="premium">
          <Lock size={11} className="mr-1" />Premium
        </Badge>
      </div>

      <h1 className="text-3xl font-semibold text-text-primary mb-3">
        Разблокируй все возможности
      </h1>
      <p className="text-text-muted mb-10 leading-relaxed">
        Получи доступ ко всем курсам, эксклюзивным проектам и сертификатам.
      </p>

      <Card className="mb-8 text-left space-y-3 py-6">
        {FEATURES.map(f => (
          <div key={f} className="flex items-center gap-3">
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <span className="text-sm text-text-primary">{f}</span>
          </div>
        ))}
      </Card>

      <Link href="/auth/register">
        <Button variant="primary" size="md" className="px-8 py-3 text-base">
          Попробовать Premium
        </Button>
      </Link>
    </div>
  )
}
