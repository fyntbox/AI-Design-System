import * as React from 'react'
import { cn } from './utils'

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  leadingIcon?: React.ReactNode
  trailingIcon?: React.ReactNode
  error?: boolean
  inputSize?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'filled' | 'underline'
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      leadingIcon,
      trailingIcon,
      error,
      inputSize = 'md',
      variant = 'default',
      disabled,
      style,
      ...props
    },
    ref
  ) => {
    const isUnderline = variant === 'underline'
    const sizeClasses = {
      sm: 'h-8 text-xs',
      md: 'h-9 text-xs',
      lg: 'h-10.5 text-sm',
    }

    const paddingClasses = {
      sm: cn(leadingIcon ? 'pl-8' : isUnderline ? 'px-0' : 'px-2.5', trailingIcon ? 'pr-8' : isUnderline ? 'pr-0' : 'pr-2.5'),
      md: cn(leadingIcon ? 'pl-9' : isUnderline ? 'px-0' : 'px-3', trailingIcon ? 'pr-9' : isUnderline ? 'pr-0' : 'pr-3'),
      lg: cn(leadingIcon ? 'pl-10' : isUnderline ? 'px-0' : 'px-3.5', trailingIcon ? 'pr-10' : isUnderline ? 'pr-0' : 'pr-3.5'),
    }

    const { onChange, readOnly, value, ...restProps } = props
    const isControlledWithoutOnChange = value !== undefined && !onChange
    const effectiveReadOnly = isControlledWithoutOnChange ? true : readOnly
    const effectiveOnChange = onChange || (isControlledWithoutOnChange ? (() => {}) : undefined)
    const controlledValue = value !== undefined ? (value ?? '') : undefined

    const inputNode = (
      <input
        type={type}
        disabled={disabled}
        ref={ref}
        style={{
          ...style,
          borderRadius: isUnderline ? '0px' : style?.borderRadius,
        }}
        className={cn(
          'w-full min-w-[350px] py-1 font-normal text-[var(--text-primary)] transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[var(--text-placeholder)] placeholder:font-normal focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          isUnderline
            ? cn(
                '!rounded-none border-b-2 border-t-0 border-l-0 border-r-0 bg-transparent shadow-none px-0 outline-none ring-0',
                error
                  ? 'border-b-red-500 focus:border-b-red-500'
                  : 'border-b-[var(--border-strong)] hover:border-b-[var(--border-default)] focus:border-b-[var(--action-primary)] focus-visible:border-b-[var(--action-primary)]'
              )
            : cn(
                'rounded-[var(--radius-md)] border bg-[var(--surface-primary)] shadow-2xs focus:border-[var(--action-primary)] focus-visible:outline-none focus-visible:border-[var(--action-primary)]',
                error
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-[var(--border-strong)] hover:border-[var(--border-default)]'
              ),
          sizeClasses[inputSize],
          paddingClasses[inputSize],
          className
        )}
        {...restProps}
        readOnly={effectiveReadOnly}
        onChange={effectiveOnChange}
        value={controlledValue}
      />
    )

    if (!leadingIcon && !trailingIcon) {
      return inputNode
    }

    return (
      <div className="relative flex w-full min-w-[350px] items-center">
        {leadingIcon && (
          <div
            className={cn(
              'pointer-events-none absolute flex items-center justify-center text-[var(--text-tertiary)]',
              inputSize === 'sm' ? 'left-2.5 size-3.5' : inputSize === 'lg' ? 'left-3.5 size-4.5' : 'left-3 size-4'
            )}
            aria-hidden="true"
          >
            {leadingIcon}
          </div>
        )}
        {inputNode}
        {trailingIcon && (
          <div
            className={cn(
              'absolute flex items-center justify-center text-[var(--text-tertiary)]',
              inputSize === 'sm' ? 'right-2.5 size-3.5' : inputSize === 'lg' ? 'right-3.5 size-4.5' : 'right-3 size-4'
            )}
          >
            {trailingIcon}
          </div>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'
