'use client'

import * as React from 'react'
import { Calendar, Check, X } from 'lucide-react'
import { cn } from './utils'

export interface ChipProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'assist' | 'filter' | 'input' | 'suggestion'
  label?: string
  onDismiss?: () => void
  disabled?: boolean
}

export const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
  (
    {
      variant = 'assist',
      label,
      onDismiss,
      disabled = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const defaultLabels = {
      assist: 'Assist',
      filter: 'Filter',
      input: 'Input',
      suggestion: 'Suggestion',
    }

    const text = children || label || defaultLabels[variant] || 'Chip'

    const variantStyles = {
      assist:
        'border border-[var(--border-default,#cac4d0)] bg-transparent text-[var(--text-primary,#1d1b20)]',
      filter:
        'border border-[var(--action-primary-subtle,#e8def8)] bg-[var(--action-primary-subtle,#e8def8)] text-[var(--action-primary,#6750a4)] font-medium',
      input:
        'border border-[var(--border-default,#cac4d0)] bg-transparent text-[var(--text-primary,#1d1b20)]',
      suggestion:
        'border border-[var(--border-default,#cac4d0)] bg-transparent text-[var(--text-primary,#1d1b20)]',
    }

    return (
      <div
        ref={ref}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        className={cn(
          'ds-chip inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all select-none cursor-pointer',
          variantStyles[variant] || variantStyles.assist,
          disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
          className
        )}
        {...props}
      >
        {variant === 'assist' && (
          <Calendar className="size-4 shrink-0 text-[var(--text-secondary,#49454f)]" aria-hidden="true" />
        )}
        {variant === 'filter' && (
          <Check className="size-4 shrink-0 text-[var(--action-primary,#6750a4)] stroke-[2.5]" aria-hidden="true" />
        )}
        <span>{text}</span>
        {variant === 'input' && (
          <button
            type="button"
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation()
              onDismiss?.()
            }}
            aria-label="Remove chip"
            className="p-0.5 rounded-full hover:bg-[var(--surface-tertiary,#e8def8)] transition-colors cursor-pointer"
          >
            <X className="size-3.5 text-[var(--text-secondary,#49454f)]" aria-hidden="true" />
          </button>
        )}
      </div>
    )
  }
)
Chip.displayName = 'Chip'

