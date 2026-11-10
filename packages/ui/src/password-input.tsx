'use client'

import * as React from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from './utils'

export interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  inputSize?: 'sm' | 'md' | 'lg'
  showCapsLockWarning?: boolean
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      className,
      inputSize = 'md',
      showCapsLockWarning = true,
      disabled = false,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = React.useState(false)
    const [capsLockOn, setCapsLockOn] = React.useState(false)

    const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (showCapsLockWarning) {
        setCapsLockOn(e.getModifierState('CapsLock'))
      }
      props.onKeyUp?.(e)
    }

    const sizeStyles: Record<string, string> = {
      sm: 'h-8 px-2.5 text-xs',
      md: 'h-9 px-3 text-sm',
      lg: 'h-10 px-3.5 text-base',
    }

    return (
      <div className="w-full space-y-1">
        <div className="relative flex items-center">
          <input
            ref={ref}
            type={showPassword ? 'text' : 'password'}
            disabled={disabled}
            onKeyUp={handleKeyUp}
            className={cn(
              'w-full rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]',
              'pr-10 transition-colors',
              'focus-visible:outline-none focus-visible:border-[var(--action-primary)] focus-visible:ring-1 focus-visible:ring-[var(--action-primary)]',
              'disabled:opacity-50 disabled:pointer-events-none disabled:bg-[var(--surface-secondary)]',
              sizeStyles[inputSize] || sizeStyles.md,
              className
            )}
            {...props}
          />

          <button
            type="button"
            disabled={disabled}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center min-h-[44px] min-w-[44px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:text-[var(--action-primary)] cursor-pointer disabled:pointer-events-none disabled:opacity-50"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>

        {capsLockOn && (
          <p className="text-[11px] text-amber-500 font-medium">
            Caps Lock is on
          </p>
        )}
      </div>
    )
  }
)

PasswordInput.displayName = 'PasswordInput'

