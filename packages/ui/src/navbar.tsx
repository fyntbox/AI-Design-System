import * as React from 'react'
import { cn } from './utils'

export interface NavbarProps extends React.HTMLAttributes<HTMLElement> { }

export function Navbar({ className, children, ...props }: NavbarProps) {
  return (
    <header
      className={cn(
        'flex h-14 w-full items-center justify-between  bg-[var(--surface-primary)] px-4 sm:px-6 text-xs text-[var(--text-primary)]',
        className
      )}
      {...props}
    >
      {children}
    </header>
  )
}

export function NavbarBrand({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex items-center gap-2.5 font-bold text-sm text-[var(--text-primary)]', className)} {...props}>
      {children}
    </div>
  )
}

export function NavbarNav({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <nav
      aria-label={props['aria-label'] || 'Main navigation'}
      className={cn('hidden md:flex items-center gap-4 text-xs font-medium text-[var(--text-secondary)]', className)}
      {...props}
    >
      {children}
    </nav>
  )
}

export function NavbarActions({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex items-center gap-2', className)} {...props}>
      {children}
    </div>
  )
}

