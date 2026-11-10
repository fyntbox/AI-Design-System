import * as React from 'react'
import { cn } from './utils'

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  collapsed?: boolean
}

export function Sidebar({ className, collapsed = false, children, ...props }: SidebarProps) {
  return (
    <aside
      aria-label={props['aria-label'] || 'Sidebar navigation'}
      className={cn(
        'flex flex-col border-r border-[var(--border-default)] bg-[var(--surface-secondary)] text-[var(--text-primary)] transition-all duration-200 select-none',
        collapsed ? 'w-16' : 'w-64',
        className
      )}
      {...props}
    >
      {children}
    </aside>
  )
}

export function SidebarHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex h-14 items-center px-4 ', className)} {...props}>
      {children}
    </div>
  )
}

export function SidebarContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex-1 overflow-y-auto p-3 space-y-1', className)} {...props}>
      {children}
    </div>
  )
}

export function SidebarFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-3  mt-auto', className)} {...props}>
      {children}
    </div>
  )
}

export interface SidebarItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  icon?: React.ReactNode
}

export function SidebarItem({ className, active, icon, children, ...props }: SidebarItemProps) {
  return (
    <button
      type="button"
      className={cn(
        'flex w-full items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium transition-colors cursor-pointer text-left',
        active
          ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--surface-tertiary)] hover:text-[var(--text-primary)]',
        className
      )}
      {...props}
    >
      {icon && <span className="size-4 shrink-0 flex items-center justify-center">{icon}</span>}
      <span className="truncate">{children}</span>
    </button>
  )
}

