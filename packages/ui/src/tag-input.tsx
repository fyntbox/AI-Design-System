'use client'

import * as React from 'react'
import { X } from 'lucide-react'
import { cn } from './utils'

export interface TagInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  tags?: string[]
  onChange?: (tags: string[]) => void
  placeholder?: string
  disabled?: boolean
  maxTags?: number
}

export function TagInput({
  className,
  tags = ['Design', 'Tokens'],
  onChange,
  placeholder = 'Add tag...',
  disabled = false,
  maxTags,
  ...props
}: TagInputProps) {
  const [internalTags, setInternalTags] = React.useState<string[]>(tags)
  const [inputValue, setInputValue] = React.useState('')

  const activeTags = tags !== undefined ? tags : internalTags

  const addTag = (tag: string) => {
    const trimmed = tag.trim()
    if (!trimmed || activeTags.includes(trimmed)) return
    if (maxTags && activeTags.length >= maxTags) return

    const next = [...activeTags, trimmed]
    setInternalTags(next)
    onChange?.(next)
    setInputValue('')
  }

  const removeTag = (indexToRemove: number) => {
    if (disabled) return
    const next = activeTags.filter((_, idx) => idx !== indexToRemove)
    setInternalTags(next)
    onChange?.(next)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(inputValue)
    } else if (e.key === 'Backspace' && !inputValue && activeTags.length > 0) {
      removeTag(activeTags.length - 1)
    }
  }

  return (
    <div
      className={cn(
        'flex min-h-[36px] w-full flex-wrap items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-primary)] p-1.5 text-xs text-[var(--text-primary)] transition-colors focus-within:border-[var(--action-primary)] shadow-2xs',
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
      {...props}
    >
      {activeTags.map((tag, idx) => (
        <span
          key={`${tag}-${idx}`}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--surface-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)]"
        >
          <span>{tag}</span>
          {!disabled && (
            <button
              type="button"
              aria-label={`Remove tag ${tag}`}
              onClick={() => removeTag(idx)}
              className="rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <X size={11} />
            </button>
          )}
        </span>
      ))}

      <input
        type="text"
        disabled={disabled}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={activeTags.length === 0 ? placeholder : ''}
        className="flex-1 bg-transparent px-1 py-0.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] focus:outline-none min-w-[80px]"
      />
    </div>
  )
}
