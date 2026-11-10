import * as React from 'react'
import { cn } from './utils'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'card' | 'circle' | 'text'
}

export function Skeleton({
  className,
  variant = 'default',
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse transition-colors',
        variant === 'circle' && 'rounded-full bg-[var(--surface-tertiary)]',
        variant === 'card' && 'rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)]',
        variant === 'text' && 'h-3.5 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]',
        variant === 'default' && 'rounded-[var(--radius-sm,4px)] bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]',
        className
      )}
      {...props}
    />
  )
}

