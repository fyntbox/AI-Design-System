'use client'

import * as React from 'react'
import { cn } from './utils'

export interface ListProps extends React.HTMLAttributes<HTMLUListElement> {
  ordered?: boolean
  divided?: boolean
}

export const List = React.forwardRef<HTMLUListElement, ListProps>(
  ({ ordered = false, divided = true, className, children, ...props }, ref) => {
    const Component = ordered ? 'ol' : 'ul'

    return (
      <Component
        ref={ref as any}
        className={cn(
          'w-full space-y-1',
          divided && 'divide-y divide-[var(--border-default)]',
          className
        )}
        {...props}
      >
        {children}
      </Component>
    )
  }
)
List.displayName = 'List'

export interface ListItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  active?: boolean
  disabled?: boolean
}

export const ListItem = React.forwardRef<HTMLLIElement, ListItemProps>(
  ({ active = false, disabled = false, className, children, ...props }, ref) => {
    return (
      <li
        ref={ref}
        className={cn(
          'flex items-center justify-between py-2.5 px-3 rounded-[var(--radius-md,6px)] text-sm transition-colors',
          active
            ? 'bg-[var(--surface-secondary)] text-[var(--text-primary)] font-semibold'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]/50',
          disabled && 'opacity-50 pointer-events-none',
          className
        )}
        {...props}
      >
        {children}
      </li>
    )
  }
)
ListItem.displayName = 'ListItem'

export const ListItemIcon = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn('mr-3 flex h-4 w-4 shrink-0 items-center justify-center text-[var(--text-tertiary)]', className)}
    {...props}
  />
)
ListItemIcon.displayName = 'ListItemIcon'

export const ListItemText = ({
  primary,
  secondary,
  className,
}: {
  primary: React.ReactNode
  secondary?: React.ReactNode
  className?: string
}) => (
  <div className={cn('flex-1 min-w-0 text-left', className)}>
    <div className="font-medium text-sm text-[var(--text-primary)] truncate">{primary}</div>
    {secondary && <div className="text-xs text-[var(--text-tertiary)] truncate mt-0.5">{secondary}</div>}
  </div>
)
ListItemText.displayName = 'ListItemText'
