'use client'

import * as React from 'react'
import { cn } from './utils'

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'fluid'
  centered?: boolean
}

export const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  ({ size = 'xl', centered = true, className, children, ...props }, ref) => {
    const maxWidthStyles = {
      sm: 'max-w-screen-sm',
      md: 'max-w-screen-md',
      lg: 'max-w-screen-lg',
      xl: 'max-w-screen-xl',
      '2xl': 'max-w-screen-2xl',
      fluid: 'max-w-full',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'w-full px-4 sm:px-6 lg:px-8',
          centered && 'mx-auto',
          maxWidthStyles[size],
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

Container.displayName = 'Container'

