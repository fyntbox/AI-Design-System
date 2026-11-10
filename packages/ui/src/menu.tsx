'use client'

import * as React from 'react'
import { cn } from './utils'

export interface MenuProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
}

export const Menu = React.forwardRef<HTMLDivElement, MenuProps>(
  ({ label, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="menu"
        aria-label={label}
        className={cn(
          'w-full min-w-[180px] rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-1.5 shadow-sm space-y-0.5',
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
Menu.displayName = 'Menu'

export interface MenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  destructive?: boolean
  icon?: React.ReactNode
  trailing?: React.ReactNode
}

export const MenuItem = React.forwardRef<HTMLButtonElement, MenuItemProps>(
  (
    {
      active = false,
      destructive = false,
      icon,
      trailing,
      disabled = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type="button"
        role="menuitem"
        disabled={disabled}
        className={cn(
          'relative flex w-full items-center justify-between min-h-[40px] px-2.5 py-2 rounded-[var(--radius-sm,4px)] text-xs font-medium transition-colors cursor-pointer select-none',
          'focus-visible:outline-none focus-visible:bg-[var(--surface-secondary)] focus-visible:text-[var(--text-primary)]',
          destructive
            ? 'text-red-600 hover:bg-red-500/10'
            : active
            ? 'bg-[var(--surface-secondary)] text-[var(--text-primary)] font-semibold'
            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]',
          disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
          className
        )}
        {...props}
      >
        <div className="flex items-center gap-2 truncate">
          {icon && <span className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]">{icon}</span>}
          <span className="truncate">{children}</span>
        </div>
        {trailing && <span className="ml-2 text-[10px] text-[var(--text-tertiary)] font-mono">{trailing}</span>}
      </button>
    )
  }
)
MenuItem.displayName = 'MenuItem'

export const MenuDivider = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="separator"
      className={cn('my-1 h-px bg-[var(--border-default)] -mx-1', className)}
      {...props}
    />
  )
)
MenuDivider.displayName = 'MenuDivider'

export interface MenuGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  heading?: string
}

export const MenuGroup = React.forwardRef<HTMLDivElement, MenuGroupProps>(
  ({ heading, className, children, ...props }, ref) => (
    <div ref={ref} className={cn('py-1 space-y-0.5', className)} {...props}>
      {heading && (
        <div className="px-2.5 py-1 text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">
          {heading}
        </div>
      )}
      {children}
    </div>
  )
)
MenuGroup.displayName = 'MenuGroup'

