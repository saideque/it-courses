import { cn } from '@/lib/utils'
import { CheckCircle2, Circle } from 'lucide-react'

interface Step {
  id: string
  title: string
  completed: boolean
  current?: boolean
}

interface ProgressStepsProps {
  steps: Step[]
  className?: string
}

export function ProgressSteps({ steps, className }: ProgressStepsProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {steps.map(step => (
        <div
          key={step.id}
          className={cn(
            'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors',
            step.current && 'bg-accent/10',
          )}
        >
          {step.completed
            ? <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
            : <Circle size={15} className={cn('shrink-0', step.current ? 'text-accent' : 'text-text-hint')} />
          }
          <span className={cn(
            step.completed ? 'text-text-muted line-through' : step.current ? 'text-text-primary' : 'text-text-muted'
          )}>
            {step.title}
          </span>
        </div>
      ))}
    </div>
  )
}
