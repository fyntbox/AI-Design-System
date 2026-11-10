'use client'

import * as React from 'react'
import { X } from 'lucide-react'
import { cn } from './utils'

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  icon?: React.ReactNode
  onDismiss?: () => void
  disabled?: boolean
}

export const Tag = React.forwardRef<HTMLSpanElement, TagProps>(
  (
    {
      variant = 'default',
      size = 'md',
      icon,
      onDismiss,
      disabled = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      default:
        'bg-[var(--surface-secondary)] text-[var(--text-primary)] border-[var(--border-default)]',
      primary:
        'bg-[var(--action-primary)]/10 text-[var(--action-primary)] border-[var(--action-primary)]/20',
      success:
        'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      warning:
        'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      danger:
        'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    }

    const sizeStyles = {
      sm: 'h-6 px-2 text-[11px] gap-1 rounded-[var(--radius-sm,4px)]',
      md: 'h-7 px-2.5 text-xs gap-1.5 rounded-[var(--radius-sm,4px)]',
      lg: 'h-8 px-3 text-sm gap-2 rounded-[var(--radius-md,6px)]',
    }

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-medium border select-none transition-colors',
          variantStyles[variant],
          sizeStyles[size],
          disabled && 'opacity-50 pointer-events-none',
          className
        )}
        {...props}
      >
        {icon && <span className="h-3.5 w-3.5 shrink-0">{icon}</span>}
        <span>{children}</span>
        {onDismiss && (
          <button
            type="button"
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation()
              onDismiss()
            }}
            aria-label="Remove tag"
            className="flex items-center justify-center min-h-[24px] min-w-[24px] -mr-1.5 hover:opacity-75 focus:outline-none cursor-pointer"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </span>
    )
  }
)

Tag.displayName = 'Tag'

