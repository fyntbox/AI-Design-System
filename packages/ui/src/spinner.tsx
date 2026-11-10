import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from './utils'

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'secondary' | 'white'
  label?: string
}

export const Spinner = React.forwardRef<HTMLDivElement, SpinnerProps>(
  ({ className, size = 'md', variant = 'primary', label = 'Loading...', ...props }, ref) => {
    const sizeClasses = {
      sm: 'size-4',
      md: 'size-5',
      lg: 'size-7',
    }

    const variantClasses = {
      primary: 'text-[var(--action-primary)]',
      secondary: 'text-[var(--text-secondary)]',
      white: 'text-white',
    }

    return (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        className={cn('inline-flex items-center justify-center', className)}
        {...props}
      >
        <Loader2 className={cn('animate-spin', sizeClasses[size], variantClasses[variant])} />
        <span className="sr-only">{label}</span>
      </div>
    )
  }
)
Spinner.displayName = 'Spinner'

