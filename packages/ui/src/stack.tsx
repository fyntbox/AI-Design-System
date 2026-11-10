'use client'

import * as React from 'react'
import { cn } from './utils'

export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse'
  gap?: 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 // 4px scale multiplier
  align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
  wrap?: boolean
}

export const Stack = React.forwardRef<HTMLDivElement, StackProps>(
  (
    {
      direction = 'column',
      gap = 4,
      align = 'stretch',
      justify = 'start',
      wrap = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const directionStyles = {
      row: 'flex-row',
      column: 'flex-col',
      'row-reverse': 'flex-row-reverse',
      'column-reverse': 'flex-col-reverse',
    }

    const gapStyles: Record<number, string> = {
      1: 'gap-1',   // 4px
      2: 'gap-2',   // 8px
      3: 'gap-3',   // 12px
      4: 'gap-4',   // 16px
      6: 'gap-6',   // 24px
      8: 'gap-8',   // 32px
      12: 'gap-12', // 48px
      16: 'gap-16', // 64px
    }

    const alignStyles = {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      baseline: 'items-baseline',
      stretch: 'items-stretch',
    }

    const justifyStyles = {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between',
      around: 'justify-around',
      evenly: 'justify-evenly',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'flex',
          directionStyles[direction],
          gapStyles[gap] || 'gap-4',
          alignStyles[align],
          justifyStyles[justify],
          wrap && 'flex-wrap',
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

Stack.displayName = 'Stack'

