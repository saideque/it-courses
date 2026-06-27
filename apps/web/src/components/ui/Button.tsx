import { cn } from '@/lib/utils'
import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'outline'
  size?: 'sm' | 'md'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        size === 'sm' && 'text-sm px-3 py-1.5',
        size === 'md' && 'text-sm px-5 py-2.5',
        variant === 'primary' && 'bg-accent text-white hover:bg-accent-hover',
        variant === 'ghost' && 'text-text-muted hover:text-text-primary hover:bg-bg-elevated',
        variant === 'outline' && 'border border-border text-text-primary hover:border-border-strong hover:bg-bg-elevated',
        props.disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      {...props}
    />
  )
)
Button.displayName = 'Button'
