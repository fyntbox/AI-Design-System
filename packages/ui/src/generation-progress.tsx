'use client'

import * as React from 'react'
import { Check, Loader2, Circle } from 'lucide-react'
import { cn } from './utils'

export interface GenerationStage {
  id: string
  label: string
  status: 'pending' | 'active' | 'completed' | 'failed'
  details?: string
}

export interface GenerationProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  stages: GenerationStage[]
  title?: string
}

export function GenerationProgress({
  stages,
  title = 'AI Generation Pipeline',
  className,
  ...props
}: GenerationProgressProps) {
  return (
    <div
      className={cn(
        'p-5 rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-xs space-y-4',
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-2.5">
        <h4 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">
          {title}
        </h4>
        <span className="text-[10px] font-mono text-[var(--text-tertiary)]">
          {stages.filter((s) => s.status === 'completed').length}/{stages.length} Completed
        </span>
      </div>

      <div className="space-y-3">
        {stages.map((stage) => {
          return (
            <div key={stage.id} className="flex items-start gap-3 text-xs">
              <div className="shrink-0 pt-0.5">
                {stage.status === 'completed' && (
                  <div className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </div>
                )}
                {stage.status === 'active' && (
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--action-primary)]" />
                )}
                {stage.status === 'pending' && (
                  <Circle className="h-4 w-4 text-[var(--border-strong)]" />
                )}
                {stage.status === 'failed' && (
                  <div className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white font-bold text-[9px]">
                    ✕
                  </div>
                )}
              </div>

              <div className="space-y-0.5">
                <span
                  className={cn(
                    'font-medium block leading-tight',
                    stage.status === 'completed' && 'text-[var(--text-primary)]',
                    stage.status === 'active' && 'text-[var(--action-primary)] font-semibold',
                    stage.status === 'pending' && 'text-[var(--text-tertiary)]',
                    stage.status === 'failed' && 'text-red-500 font-semibold'
                  )}
                >
                  {stage.label}
                </span>
                {stage.details && (
                  <span className="text-[11px] text-[var(--text-tertiary)] block">
                    {stage.details}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

