'use client'

import * as React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from './utils'

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  value: string | number
  trend?: {
    value: string | number
    direction: 'up' | 'down' | 'neutral'
    label?: string
  }
  description?: string
  icon?: React.ReactNode
}

export const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(
  ({ title, value, trend, description, icon, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'p-5 rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-xs space-y-3',
          className
        )}
        {...props}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
            {title}
          </span>
          {icon && (
            <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md,6px)] bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
              {icon}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <div className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {value}
          </div>

          {(trend || description) && (
            <div className="flex items-center gap-2 text-xs">
              {trend && (
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 font-semibold font-mono',
                    trend.direction === 'up' && 'text-emerald-600 dark:text-emerald-400',
                    trend.direction === 'down' && 'text-red-600 dark:text-red-400',
                    trend.direction === 'neutral' && 'text-[var(--text-tertiary)]'
                  )}
                >
                  {trend.direction === 'up' && <TrendingUp className="h-3.5 w-3.5" />}
                  {trend.direction === 'down' && <TrendingDown className="h-3.5 w-3.5" />}
                  <span>{trend.value}</span>
                </span>
              )}
              {trend?.label && (
                <span className="text-[var(--text-tertiary)]">{trend.label}</span>
              )}
              {!trend && description && (
                <span className="text-[var(--text-secondary)]">{description}</span>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }
)

StatCard.displayName = 'StatCard'

