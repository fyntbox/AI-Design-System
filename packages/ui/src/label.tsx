import * as React from 'react'
import { cn } from './utils'

export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, children, required, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={cn(
          'text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] select-none flex items-center gap-1',
          className
        )}
        {...props}
      >
        {children}
        {required && <span className="text-red-500 font-bold">*</span>}
      </label>
    )
  }
)
Label.displayName = 'Label'

