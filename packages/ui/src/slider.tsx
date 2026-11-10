'use client'

import * as React from 'react'
import { cn } from './utils'

export interface SliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  onChange?: (value: number) => void
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  label?: string
}

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      value: controlledValue,
      defaultValue = 50,
      min = 0,
      max = 100,
      step = 1,
      onChange,
      disabled = false,
      size = 'md',
      label,
      className,
      ...props
    },
    ref
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
    const isControlled = controlledValue !== undefined
    const value = isControlled ? controlledValue : uncontrolledValue

    const percentage = Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100)

    const updateValue = (nextVal: number) => {
      if (disabled) return
      const clamped = Math.min(Math.max(nextVal, min), max)
      const stepped = Math.round(clamped / step) * step
      if (!isControlled) {
        setUncontrolledValue(stepped)
      }
      onChange?.(stepped)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault()
        updateValue(value + step)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault()
        updateValue(value - step)
      } else if (e.key === 'Home') {
        e.preventDefault()
        updateValue(min)
      } else if (e.key === 'End') {
        e.preventDefault()
        updateValue(max)
      }
    }

    const trackHeights: Record<string, string> = {
      sm: 'h-1',
      md: 'h-1.5',
      lg: 'h-2',
    }

    const thumbSizes: Record<string, string> = {
      sm: 'h-3.5 w-3.5',
      md: 'h-4.5 w-4.5',
      lg: 'h-5.5 w-5.5',
    }

    return (
      <div className={cn('w-full space-y-1', className)}>
        {label && (
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>{label}</span>
            <span className="font-mono">{value}</span>
          </div>
        )}
        <div
          ref={ref}
          className="relative flex items-center min-h-[44px] w-full cursor-pointer touch-none select-none"
          {...props}
        >
          {/* Background Track */}
          <div
            className={cn(
              'relative w-full rounded-full bg-[var(--surface-secondary)] border border-[var(--border-default)] overflow-hidden',
              trackHeights[size] || trackHeights.md,
              disabled && 'opacity-50'
            )}
          >
            {/* Filled Active Track */}
            <div
              className="h-full bg-[var(--action-primary)] transition-all duration-75"
              style={{ width: `${percentage}%` }}
            />
          </div>

          {/* Interactive Thumb Envelope */}
          <div
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-valuenow={value}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-label={label || 'Slider'}
            aria-disabled={disabled || undefined}
            onKeyDown={handleKeyDown}
            className={cn(
              'absolute top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full border-2 border-[var(--action-primary)] bg-white shadow-sm transition-transform cursor-grab active:cursor-grabbing',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action-primary)] focus-visible:ring-offset-2',
              thumbSizes[size] || thumbSizes.md,
              disabled && 'pointer-events-none opacity-50'
            )}
            style={{ left: `${percentage}%` }}
          />
        </div>
      </div>
    )
  }
)

Slider.displayName = 'Slider'

