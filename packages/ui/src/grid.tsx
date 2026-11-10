'use client'

import * as React from 'react'
import { cn } from './utils'

export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | 8 | 12
  gap?: 1 | 2 | 3 | 4 | 6 | 8 | 12 // 4px scale multiplier
}

export const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  ({ cols = 12, gap = 4, className, children, ...props }, ref) => {
    const colStyles: Record<number, string> = {
      1: 'grid-cols-1',
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
      5: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
      6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
      8: 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-8',
      12: 'grid-cols-12',
    }

    const gapStyles: Record<number, string> = {
      1: 'gap-1',   // 4px
      2: 'gap-2',   // 8px
      3: 'gap-3',   // 12px
      4: 'gap-4',   // 16px
      6: 'gap-6',   // 24px
      8: 'gap-8',   // 32px
      12: 'gap-12', // 48px
    }

    return (
      <div
        ref={ref}
        className={cn('grid', colStyles[cols] || 'grid-cols-12', gapStyles[gap] || 'gap-4', className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
Grid.displayName = 'Grid'

export interface GridItemProps extends React.HTMLAttributes<HTMLDivElement> {
  span?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 'full'
}

export const GridItem = React.forwardRef<HTMLDivElement, GridItemProps>(
  ({ span = 1, className, children, ...props }, ref) => {
    const spanStyles: Record<string | number, string> = {
      1: 'col-span-1',
      2: 'col-span-2',
      3: 'col-span-3',
      4: 'col-span-4',
      5: 'col-span-5',
      6: 'col-span-6',
      7: 'col-span-7',
      8: 'col-span-8',
      9: 'col-span-9',
      10: 'col-span-10',
      11: 'col-span-11',
      12: 'col-span-12',
      full: 'col-span-full',
    }

    return (
      <div
        ref={ref}
        className={cn(spanStyles[span] || 'col-span-1', className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
GridItem.displayName = 'GridItem'

