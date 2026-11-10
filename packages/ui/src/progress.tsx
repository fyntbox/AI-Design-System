'use client'

import * as React from 'react'
import { cn } from './utils'

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number
  max?: number
  variant?: 'linear' | 'circular' | 'default' | 'success'
  size?: 'sm' | 'md' | 'lg'
  diameter?: number
  strokeWidth?: number
  label?: string
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value = 0,
      max = 100,
      variant = 'linear',
      size = 'md',
      diameter = 48,
      strokeWidth = 4,
      label,
      className,
      ...props
    },
    ref
  ) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

    if (variant === 'circular') {
      const radius = (diameter - strokeWidth) / 2
      const circumference = 2 * Math.PI * radius
      const offset = circumference - (percentage / 100) * circumference

      return (
        <div
          ref={ref}
          role="progressbar"
          aria-valuenow={Math.round(percentage)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label || 'Progress'}
          className={cn('ds-progress ds-progress--circular inline-flex items-center justify-center relative select-none', className)}
          style={{ width: diameter, height: diameter }}
          {...props}
        >
          <svg width={diameter} height={diameter} className="transform -rotate-90">
            <circle
              cx={diameter / 2}
              cy={diameter / 2}
              r={radius}
              stroke="var(--border-default, #e5e7eb)"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            <circle
              cx={diameter / 2}
              cy={diameter / 2}
              r={radius}
              stroke="var(--action-primary, #6750a4)"
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
            />
          </svg>
        </div>
      )
    }

    const heightStyles: Record<string, string> = {
      sm: 'h-1', // 4px
      md: 'h-2', // 8px
      lg: 'h-3', // 12px
    }

    const indicatorStyles: Record<string, string> = {
      default: 'bg-[var(--action-primary)]',
      linear: 'bg-[var(--action-primary)]',
      success: 'bg-emerald-500',
    }

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>{label}</span>
            <span className="font-mono">{Math.round(percentage)}%</span>
          </div>
        )}
        <div
          ref={ref}
          role="progressbar"
          aria-valuenow={Math.round(percentage)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label || 'Progress'}
          className={cn(
            'relative w-full overflow-hidden rounded-full bg-[var(--surface-secondary)] border border-[var(--border-default)]',
            heightStyles[size] || heightStyles.md,
            className
          )}
          {...props}
        >
          <div
            className={cn(
              'h-full transition-all duration-300 ease-out rounded-full',
              indicatorStyles[variant] || indicatorStyles.default
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    )
  }
)

Progress.displayName = 'Progress'

