'use client'
import { cn } from '@/lib/utils'

const CATEGORIES = [
  { value: '', label: 'Все' },
  { value: 'FRONTEND', label: 'Frontend' },
  { value: 'BACKEND', label: 'Backend' },
  { value: 'DEVOPS', label: 'DevOps' },
  { value: 'API', label: 'API' },
]

interface FilterBarProps {
  active: string
  onChange: (v: string) => void
}

export function FilterBar({ active, onChange }: FilterBarProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {CATEGORIES.map(c => (
        <button
          key={c.value}
          onClick={() => onChange(c.value)}
          className={cn(
            'px-4 py-1.5 rounded-full text-sm font-medium border transition-colors',
            active === c.value
              ? 'bg-accent/15 border-accent/30 text-accent'
              : 'border-border text-text-muted hover:border-border-strong hover:text-text-primary'
          )}
        >
          {c.label}
        </button>
      ))}
    </div>
  )
}
