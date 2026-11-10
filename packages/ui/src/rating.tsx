'use client'

import * as React from 'react'
import { Star } from 'lucide-react'
import { cn } from './utils'

export interface RatingProps {
  value?: number
  defaultValue?: number
  max?: number
  onChange?: (value: number) => void
  readOnly?: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Rating({
  value: controlledValue,
  defaultValue = 0,
  max = 5,
  onChange,
  readOnly = false,
  disabled = false,
  size = 'md',
  className,
}: RatingProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
  const [hoverValue, setHoverValue] = React.useState<number | null>(null)

  const isControlled = controlledValue !== undefined
  const value = isControlled ? controlledValue : uncontrolledValue

  const displayValue = hoverValue !== null ? hoverValue : value

  const handleClick = (starIndex: number) => {
    if (readOnly || disabled) return
    const nextVal = starIndex + 1
    if (!isControlled) {
      setUncontrolledValue(nextVal)
    }
    onChange?.(nextVal)
  }

  const starSizes = {
    sm: 'h-3.5 w-3.5',
    md: 'h-4.5 w-4.5',
    lg: 'h-6 w-6',
  }

  return (
    <div
      role="radiogroup"
      aria-label="Rating"
      className={cn('inline-flex items-center gap-0.5', className)}
    >
      {Array.from({ length: max }, (_, idx) => {
        const isFilled = idx < displayValue

        return (
          <button
            key={idx}
            type="button"
            role="radio"
            aria-checked={idx + 1 === value}
            aria-label={`${idx + 1} of ${max} stars`}
            disabled={disabled || readOnly}
            onClick={() => handleClick(idx)}
            onMouseEnter={() => !readOnly && !disabled && setHoverValue(idx + 1)}
            onMouseLeave={() => !readOnly && !disabled && setHoverValue(null)}
            className={cn(
              'flex items-center justify-center p-1 rounded-[var(--radius-sm,4px)] text-amber-400 transition-transform focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--action-primary)]',
              !readOnly && !disabled && 'cursor-pointer hover:scale-110',
              disabled && 'opacity-50 pointer-events-none'
            )}
          >
            <Star
              className={cn(
                starSizes[size],
                isFilled ? 'fill-amber-400 stroke-amber-400' : 'fill-transparent stroke-[var(--border-strong)]'
              )}
            />
          </button>
        )
      })}
    </div>
  )
}

