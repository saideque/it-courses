import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number      // 0-100
  className?: string
  showLabel?: boolean
}

export function ProgressBar({ value, className, showLabel }: ProgressBarProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex-1 bg-bg-elevated rounded-full h-1.5 overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-500 rounded-full"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      {showLabel && <span className="text-xs text-text-hint tabular-nums">{Math.round(value)}%</span>}
    </div>
  )
}
