import { formatXp } from '@/lib/utils'
import { Zap } from 'lucide-react'

export function XpBadge({ xp }: { xp: number }) {
  return (
    <div className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium px-2 py-0.5 rounded-full">
      <Zap size={11} />
      <span>{formatXp(xp)} XP</span>
    </div>
  )
}
