'use client'

import * as React from 'react'
import { Sparkles, Eye, Check } from 'lucide-react'
import { cn } from './utils'

export interface AiPreviewCardProps extends React.HTMLAttributes<HTMLDivElement> {
  componentName: string
  version?: string
  confidenceScore?: number
  specimenSlot?: React.ReactNode
  onInspect?: () => void
  onApprove?: () => void
}

export function AiPreviewCard({
  componentName,
  version = 'v1.0.0',
  confidenceScore = 98,
  specimenSlot,
  onInspect,
  onApprove,
  className,
  ...props
}: AiPreviewCardProps) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden shadow-xs space-y-0',
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between p-3.5 border-b border-[var(--border-default)] bg-[var(--surface-secondary)]/50">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--action-primary)]" />
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            {componentName}
          </span>
          <span className="text-[10px] font-mono text-[var(--text-tertiary)] px-1.5 py-0.2 rounded bg-[var(--surface-primary)] border border-[var(--border-default)]">
            {version}
          </span>
        </div>

        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          {confidenceScore}% Match
        </span>
      </div>

      <div className="p-6 flex items-center justify-center bg-[var(--surface-primary)] min-h-[120px]">
        {specimenSlot || (
          <div className="text-xs text-[var(--text-tertiary)] italic">
            Specimen rendering preview
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 p-3 border-t border-[var(--border-default)] bg-[var(--surface-secondary)]/30">
        {onInspect && (
          <button
            type="button"
            onClick={onInspect}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm,6px)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Inspect Specs</span>
          </button>
        )}
        {onApprove && (
          <button
            type="button"
            onClick={onApprove}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm,6px)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs hover:opacity-90 cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Approve Component</span>
          </button>
        )}
      </div>
    </div>
  )
}

