import * as React from 'react'
import { cn } from './utils'

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'vertical' | 'horizontal' | 'both'
}

export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ className, orientation = 'vertical', children, ...props }, ref) => {
    const overflowClasses = {
      vertical: 'overflow-y-auto overflow-x-hidden',
      horizontal: 'overflow-x-auto overflow-y-hidden',
      both: 'overflow-auto',
    }

    return (
      <div
        ref={ref}
        tabIndex={props.tabIndex ?? 0}
        role={props.role || 'region'}
        aria-label={props['aria-label'] || 'Scrollable area'}
        className={cn('relative max-h-full w-full focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-strong)]', overflowClasses[orientation], className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
ScrollArea.displayName = 'ScrollArea'

