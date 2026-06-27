import { Flame } from 'lucide-react'

export function StreakBadge({ streak }: { streak: number }) {
  if (streak === 0) return null
  return (
    <div className="inline-flex items-center gap-1 bg-accent/10 border border-accent/20 text-accent text-xs font-medium px-2 py-0.5 rounded-full">
      <Flame size={11} />
      <span>{streak} {streak === 1 ? 'день' : 'дней'}</span>
    </div>
  )
}
