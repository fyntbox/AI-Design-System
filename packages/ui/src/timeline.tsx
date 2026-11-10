'use client'

import * as React from 'react'
import { cn } from './utils'

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {}

export const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <ol
        ref={ref}
        className={cn('relative border-l border-[var(--border-default)] ml-3 space-y-6', className)}
        {...props}
      >
        {children}
      </ol>
    )
  }
)
Timeline.displayName = 'Timeline'

export interface TimelineItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  date?: string
  title: string
  description?: string
  status?: 'default' | 'completed' | 'active'
}

export const TimelineItem = React.forwardRef<HTMLLIElement, TimelineItemProps>(
  ({ date, title, description, status = 'default', className, children, ...props }, ref) => {
    const dotColors = {
      default: 'bg-[var(--surface-tertiary)] border-[var(--border-strong)]',
      completed: 'bg-emerald-500 border-emerald-600',
      active: 'bg-[var(--action-primary)] border-[var(--action-primary)] animate-pulse',
    }

    return (
      <li ref={ref} className={cn('ml-6', className)} {...props}>
        <span
          className={cn(
            'absolute -left-2 flex h-4 w-4 items-center justify-center rounded-full border-2 bg-white',
            dotColors[status]
          )}
        />
        <div className="space-y-1">
          {date && (
            <time className="block text-xs font-mono text-[var(--text-tertiary)]">
              {date}
            </time>
          )}
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            {title}
          </h4>
          {description && (
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {description}
            </p>
          )}
          {children}
        </div>
      </li>
    )
  }
)
TimelineItem.displayName = 'TimelineItem'

