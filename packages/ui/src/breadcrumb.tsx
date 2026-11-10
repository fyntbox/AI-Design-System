import * as React from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from './utils'

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {}

export function Breadcrumb({ className, ...props }: BreadcrumbProps) {
  return <nav aria-label="Breadcrumb" className={cn('flex items-center text-xs', className)} {...props} />
}

export function BreadcrumbList({ className, ...props }: React.OlHTMLAttributes<HTMLOListElement>) {
  return (
    <ol
      className={cn(
        'flex flex-wrap items-center gap-1.5 break-words text-[var(--text-secondary)]',
        className
      )}
      {...props}
    />
  )
}

export function BreadcrumbItem({ className, ...props }: React.LiHTMLAttributes<HTMLLIElement>) {
  return <li className={cn('inline-flex items-center gap-1.5', className)} {...props} />
}

export function BreadcrumbLink({
  className,
  asChild,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { asChild?: boolean }) {
  return (
    <a
      className={cn('transition-colors hover:text-[var(--text-primary)] cursor-pointer', className)}
      {...props}
    />
  )
}

export function BreadcrumbPage({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn('font-medium text-[var(--text-primary)]', className)}
      {...props}
    />
  )
}

export function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.LiHTMLAttributes<HTMLLIElement>) {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      className={cn('[&>svg]:size-3.5 opacity-60 text-[var(--text-tertiary)]', className)}
      {...props}
    >
      {children ?? <ChevronRight size={13} />}
    </li>
  )
}

