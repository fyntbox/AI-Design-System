'use client'

import * as React from 'react'
import { Cpu, ChevronDown, Check, Zap } from 'lucide-react'
import { cn } from './utils'

export interface ModelOption {
  id: string
  name: string
  provider: string
  tier?: 'fast' | 'balanced' | 'powerful'
  contextLength?: string
}

export interface ModelSelectorProps {
  models?: ModelOption[]
  selectedModelId: string
  onSelectModel: (id: string) => void
  disabled?: boolean
  className?: string
}

const DEFAULT_MODELS: ModelOption[] = [
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'Google', tier: 'powerful', contextLength: '1M tokens' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'Google', tier: 'fast', contextLength: '1M tokens' },
  { id: 'claude-3-7-sonnet', name: 'Claude 3.7 Sonnet', provider: 'Anthropic', tier: 'balanced', contextLength: '200k tokens' },
]

export function ModelSelector({
  models = DEFAULT_MODELS,
  selectedModelId,
  onSelectModel,
  disabled = false,
  className,
}: ModelSelectorProps) {
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedModel = models.find((m) => m.id === selectedModelId) || models[0]

  const tierStyles = {
    fast: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    balanced: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20',
    powerful: 'text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20',
  }

  return (
    <div ref={containerRef} className={cn('relative inline-block w-full max-w-xs', className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={cn(
          'flex h-10 w-full items-center justify-between rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-3 text-xs transition-colors cursor-pointer select-none',
          'focus-visible:outline-none focus-visible:border-[var(--action-primary)] focus-visible:ring-1 focus-visible:ring-[var(--action-primary)]',
          disabled && 'opacity-50 pointer-events-none'
        )}
      >
        <div className="flex items-center gap-2 truncate">
          <Cpu className="h-4 w-4 shrink-0 text-[var(--action-primary)]" />
          <span className="font-semibold text-[var(--text-primary)] truncate">
            {selectedModel?.name}
          </span>
          {selectedModel?.tier && (
            <span
              className={cn(
                'text-[9px] font-mono px-1.5 py-0.2 rounded border uppercase font-bold',
                tierStyles[selectedModel.tier]
              )}
            >
              {selectedModel.tier}
            </span>
          )}
        </div>

        <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
      </button>

      {open && (
        <div className="absolute top-full left-0 z-50 mt-1 w-full rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-1 shadow-lg animate-in fade-in-0 zoom-in-95">
          {models.map((m) => {
            const isSelected = m.id === selectedModelId

            return (
              <div
                key={m.id}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelectModel(m.id)
                  setOpen(false)
                }}
                className={cn(
                  'flex items-center justify-between p-2 rounded-[var(--radius-sm,4px)] text-xs transition-colors cursor-pointer select-none',
                  isSelected
                    ? 'bg-[var(--action-primary)]/10 text-[var(--action-primary)] font-semibold'
                    : 'text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]'
                )}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium">{m.name}</span>
                    <span className="text-[10px] text-[var(--text-tertiary)] font-mono">
                      ({m.provider})
                    </span>
                  </div>
                  {m.contextLength && (
                    <div className="text-[10px] text-[var(--text-tertiary)] font-mono">
                      {m.contextLength}
                    </div>
                  )}
                </div>

                {isSelected && <Check className="h-4 w-4 text-[var(--action-primary)]" />}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

