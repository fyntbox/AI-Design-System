'use client'

import * as React from 'react'
import { Sparkles, Check, X } from 'lucide-react'
import { cn } from './utils'

export interface RecommendationCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  reasoning: string
  confidence?: number
  impact?: 'low' | 'medium' | 'high'
  onAccept?: () => void
  onReject?: () => void
}

export function RecommendationCard({
  title,
  reasoning,
  confidence = 94,
  impact = 'medium',
  onAccept,
  onReject,
  className,
  ...props
}: RecommendationCardProps) {
  const impactStyles = {
    low: 'text-neutral-500 bg-neutral-500/10 border-neutral-500/20',
    medium: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
    high: 'text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20',
  }

  return (
    <div
      className={cn(
        'p-4 rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-xs space-y-3',
        className
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--action-primary)]/10 text-[var(--action-primary)]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="space-y-0.5">
            <h4 className="text-xs font-semibold text-[var(--text-primary)] leading-tight">
              {title}
            </h4>
            <div className="flex items-center gap-2 pt-0.5">
              <span className="text-[10px] font-mono text-[var(--text-tertiary)]">
                {confidence}% Confidence
              </span>
              <span
                className={cn(
                  'text-[10px] font-mono font-medium px-1.5 py-0.2 rounded border uppercase',
                  impactStyles[impact]
                )}
              >
                {impact} impact
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-[var(--text-secondary)] leading-relaxed pl-9">
        {reasoning}
      </p>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle,var(--border-default))]">
        {onReject && (
          <button
            type="button"
            onClick={onReject}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-[var(--radius-sm,4px)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Dismiss</span>
          </button>
        )}
        {onAccept && (
          <button
            type="button"
            onClick={onAccept}
            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-[var(--radius-sm,4px)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs hover:opacity-90 cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Apply</span>
          </button>
        )}
      </div>
    </div>
  )
}

