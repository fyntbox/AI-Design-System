import * as React from 'react'
import { cn } from './utils'

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, rows = 4, ...props }, ref) => {
    const { onChange, readOnly, value, ...restProps } = props
    const isControlledWithoutOnChange = value !== undefined && !onChange
    const effectiveReadOnly = isControlledWithoutOnChange ? true : readOnly
    const effectiveOnChange = onChange || (isControlledWithoutOnChange ? (() => {}) : undefined)

    return (
      <textarea
        rows={rows}
        className={cn(
          'flex min-h-[96px] w-full min-w-[350px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] placeholder:font-normal focus:outline-none focus:border-[var(--action-primary)] focus-visible:outline-none focus-visible:border-[var(--action-primary)] disabled:cursor-not-allowed disabled:opacity-50 transition-colors shadow-2xs',
          className
        )}
        ref={ref}
        {...restProps}
        readOnly={effectiveReadOnly}
        onChange={effectiveOnChange}
        value={value}
      />
    )
  }
)
Textarea.displayName = 'Textarea'

