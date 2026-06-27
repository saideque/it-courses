import { cn } from '@/lib/utils'

interface BadgeProps {
  variant?: 'default' | 'premium' | 'free' | 'beginner' | 'intermediate' | 'advanced'
  children: React.ReactNode
  className?: string
}

const variantStyles = {
  default:      'bg-bg-elevated text-text-muted border border-border',
  premium:      'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  free:         'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  beginner:     'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  intermediate: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  advanced:     'bg-purple-500/15 text-purple-400 border border-purple-500/30',
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full', variantStyles[variant], className)}>
      {children}
    </span>
  )
}
