'use client'

import * as React from 'react'
import { ArrowUp, Paperclip } from 'lucide-react'
import { cn } from './utils'

export interface PromptInputProps {
  value?: string
  onChange?: (value: string) => void
  onSubmit?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  isLoading?: boolean
  maxLength?: number
  className?: string
}

export function PromptInput({
  value: controlledValue,
  onChange,
  onSubmit,
  placeholder = 'Ask AI or describe design tokens...',
  disabled = false,
  isLoading = false,
  maxLength = 2000,
  className,
}: PromptInputProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState('')
  const isControlled = controlledValue !== undefined
  const value = isControlled ? controlledValue : uncontrolledValue

  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null)

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value
    if (!isControlled) {
      setUncontrolledValue(nextVal)
    }
    onChange?.(nextVal)

    // Auto-grow height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      if (value.trim() && !disabled && !isLoading) {
        onSubmit?.(value)
      }
    }
  }

  const handleSubmit = () => {
    if (value.trim() && !disabled && !isLoading) {
      onSubmit?.(value)
    }
  }

  return (
    <div
      className={cn(
        'relative flex flex-col rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-2 shadow-xs transition-colors',
        'focus-within:border-[var(--action-primary)] focus-within:ring-1 focus-within:ring-[var(--action-primary)]',
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
    >
      <textarea
        ref={textareaRef}
        rows={2}
        value={value}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        className="w-full resize-none bg-transparent px-2 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
      />

      <div className="flex items-center justify-between pt-2 px-1 text-xs">
        <div className="flex items-center gap-1.5 text-[var(--text-tertiary)]">
          <button
            type="button"
            aria-label="Add attachment"
            className="flex items-center justify-center h-7 w-7 rounded-[var(--radius-sm,4px)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Paperclip className="h-3.5 w-3.5" />
          </button>
          <span className="text-[10px] font-mono">
            {value.length}/{maxLength}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!value.trim() || disabled || isLoading}
          aria-label="Send prompt"
          className={cn(
            'flex h-7 w-7 items-center justify-center rounded-full transition-all cursor-pointer select-none',
            value.trim() && !disabled && !isLoading
              ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs hover:opacity-90'
              : 'bg-[var(--surface-secondary)] text-[var(--text-tertiary)] pointer-events-none'
          )}
        >
          <ArrowUp className="h-3.5 w-3.5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  )
}

