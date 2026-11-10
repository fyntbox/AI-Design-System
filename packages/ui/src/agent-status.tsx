'use client'

import * as React from 'react'
import { Bot, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react'
import { cn } from './utils'

export type AgentState = 'idle' | 'thinking' | 'executing' | 'completed' | 'failed'

export interface AgentStatusProps extends React.HTMLAttributes<HTMLDivElement> {
  agentName: string
  state: AgentState
  currentTask?: string
  stepCount?: { current: number; total: number }
  modelName?: string
  elapsedSeconds?: number
}

export function AgentStatus({
  agentName,
  state,
  currentTask,
  stepCount,
  modelName,
  elapsedSeconds,
  className,
  ...props
}: AgentStatusProps) {
  const stateBadge = {
    idle: { label: 'Idle', color: 'bg-neutral-500/10 text-neutral-600 dark:text-neutral-400 border-neutral-500/20' },
    thinking: { label: 'Thinking', color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20' },
    executing: { label: 'Executing', color: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20' },
    completed: { label: 'Completed', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' },
    failed: { label: 'Failed', color: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20' },
  }

  const isRunning = state === 'thinking' || state === 'executing'

  return (
    <div
      className={cn(
        'p-4 rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-xs space-y-3',
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--text-secondary)] border border-[var(--border-default)]">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[var(--text-primary)] leading-tight">
              {agentName}
            </h4>
            {modelName && (
              <span className="text-[10px] text-[var(--text-tertiary)] font-mono">
                {modelName}
              </span>
            )}
          </div>
        </div>

        <span
          className={cn(
            'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border uppercase tracking-wider',
            stateBadge[state].color
          )}
        >
          {isRunning && <span className="h-1.5 w-1.5 rounded-full bg-current animate-ping" />}
          {state === 'completed' && <CheckCircle2 className="h-3 w-3" />}
          {state === 'failed' && <AlertTriangle className="h-3 w-3" />}
          <span>{stateBadge[state].label}</span>
        </span>
      </div>

      {currentTask && (
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {currentTask}
        </p>
      )}

      {(stepCount || elapsedSeconds !== undefined) && (
        <div className="flex items-center justify-between pt-1 border-t border-[var(--border-subtle,var(--border-default))] text-[11px] text-[var(--text-tertiary)] font-mono">
          {stepCount && (
            <span>
              Step {stepCount.current} of {stepCount.total}
            </span>
          )}
          {elapsedSeconds !== undefined && (
            <span>{elapsedSeconds}s elapsed</span>
          )}
        </div>
      )}
    </div>
  )
}

