'use client'

import * as React from 'react'
import { Search, X, Loader2, AlertCircle } from 'lucide-react'
import { cn } from './utils'

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  inputSize?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  error?: boolean
  onClear?: () => void
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      className,
      value,
      defaultValue,
      onChange,
      onKeyDown,
      onClear,
      isLoading = false,
      error = false,
      inputSize = 'md',
      disabled,
      placeholder = 'Search...',
      style,
      ...props
    },
    ref
  ) => {
    // Strip external paddingLeft/paddingRight so icon clearance is strictly preserved
    const { paddingLeft, paddingRight, ...safeStyle } = (style || {}) as React.CSSProperties

    const [internalValue, setInternalValue] = React.useState<string>(
      String(value ?? defaultValue ?? '')
    )

    React.useEffect(() => {
      if (value !== undefined) {
        setInternalValue(String(value))
      }
    }, [value])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setInternalValue(e.target.value)
      onChange?.(e)
    }

    const handleClear = () => {
      setInternalValue('')
      onClear?.()
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Escape' && internalValue) {
        e.preventDefault()
        handleClear()
      }
      onKeyDown?.(e)
    }

    const sizeClasses = {
      sm: 'h-8 text-xs !pl-8 pr-7',
      md: 'h-10 text-xs !pl-10 pr-8',
      lg: 'h-12 text-sm !pl-11 pr-9',
    }

    const iconSizeClasses = {
      sm: 'left-2.5 size-3.5',
      md: 'left-3 size-4',
      lg: 'left-3.5 size-4.5',
    }

    const clearButtonSizeClasses = {
      sm: 'right-2 size-4',
      md: 'right-2.5 size-4',
      lg: 'right-3 size-4.5',
    }

    const hasValue = internalValue.length > 0

    return (
      <div className="relative flex w-full min-w-[350px] items-center">
        <div
          className={cn(
            'pointer-events-none absolute flex items-center justify-center text-[var(--text-tertiary)]',
            iconSizeClasses[inputSize]
          )}
          aria-hidden="true"
        >
          {isLoading ? (
            <Loader2 className="size-full animate-spin text-[var(--action-primary)]" />
          ) : (
            <Search className="size-full" />
          )}
        </div>

        <input
          ref={ref}
          type="search"
          role="searchbox"
          disabled={disabled}
          value={value !== undefined ? value : internalValue}
          placeholder={placeholder}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          style={{
            ...safeStyle,
            paddingLeft: inputSize === 'lg' ? '44px' : inputSize === 'sm' ? '32px' : '40px',
          }}
          className={cn(
            'w-full min-w-[350px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-primary)] py-1 text-[var(--text-primary)] transition-colors placeholder:text-[var(--text-placeholder)] placeholder:font-normal focus:outline-none focus:border-[var(--action-primary)] focus-visible:outline-none focus-visible:border-[var(--action-primary)] disabled:cursor-not-allowed disabled:opacity-50 shadow-2xs',
            sizeClasses[inputSize],
            error && 'border-red-500 text-red-500 bg-red-500/5 focus:border-red-500 focus-visible:border-red-500 ring-1 ring-red-500/20',
            className
          )}
          {...props}
        />

        {error && !isLoading && (
          <div
            className={cn(
              'pointer-events-none absolute flex items-center justify-center text-red-500',
              clearButtonSizeClasses[inputSize]
            )}
          >
            <AlertCircle className="size-4" />
          </div>
        )}

        {hasValue && !isLoading && !disabled && !error && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={handleClear}
            className={cn(
              'absolute flex items-center justify-center rounded-full text-[var(--text-tertiary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors',
              clearButtonSizeClasses[inputSize]
            )}
          >
            <X className="size-3" />
          </button>
        )}
      </div>
    )
  }
)
SearchInput.displayName = 'SearchInput'
