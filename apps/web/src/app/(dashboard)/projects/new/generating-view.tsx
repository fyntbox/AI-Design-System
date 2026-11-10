'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  Sparkles,
  CheckCircle2,
  Loader2,
  Palette,
  Type,
  LayoutGrid,
  SunMoon,
  Component,
  ShieldCheck,
  Cpu,
  Layers,
  Wand2,
  ArrowRight,
} from 'lucide-react'
import { Badge } from '@ds-os/ui'

export interface GeneratingProgressProps {
  projectName?: string
  currentStage?: string
  progress?: number
  statusMessage?: string
  projectId?: string
}

const STAGES = [
  { id: 'intent_analysis', label: 'Intent Analysis', agent: 'IntentAnalyzer', icon: Cpu },
  { id: 'brand_strategy', label: 'Brand Architecture', agent: 'DesignStrategist', icon: Layers },
  { id: 'color_generation', label: '11-Step Color Scales', agent: 'ColorArchitect', icon: Palette },
  { id: 'typography_generation', label: 'Typography Hierarchy', agent: 'TypographyArchitect', icon: Type },
  { id: 'deterministic_scales', label: '4px Spacing & Grid', agent: 'LayoutArchitect', icon: LayoutGrid },
  { id: 'theme_mapping', label: 'Dual Theme Inversion', agent: 'ThemeArchitect', icon: SunMoon },
  { id: 'component_specs', label: 'Component Specifications', agent: 'ComponentArchitect', icon: Component },
  { id: 'canonical_assembly', label: 'Cleaning & Quality Polish', agent: 'SystemCleaner', icon: ShieldCheck },
]

const STAGE_MESSAGES: Record<string, string> = {
  intent_analysis: 'Analyzing product requirements & visual direction...',
  brand_strategy: 'Synthesizing brand architecture and design principles...',
  color_generation: 'Generating harmonious 11-step color scales and semantic tokens...',
  typography_generation: 'Currently creating typography hierarchy and font pairings...',
  deterministic_scales: 'Generating 4px layout grid, spacing, and container geometry...',
  theme_mapping: 'Assembling auto-paired dark and light theme architectures...',
  component_specs: 'Synthesizing canonical component specifications & states...',
  canonical_assembly: 'Currently cleaning and polishing the design system...',
}

const DEFAULT_STAGE = {
  id: 'intent_analysis',
  label: 'Intent Analysis',
  agent: 'IntentAnalyzer',
  icon: Cpu,
}

export function GeneratingProgressView({
  projectName,
  currentStage = 'intent_analysis',
  progress = 15,
  statusMessage,
  projectId,
}: GeneratingProgressProps) {
  // Determine active stage by stage ID or fallback to progress percentage
  const activeStageIndex = useMemo(() => {
    const foundIndex = STAGES.findIndex((s) => s.id === currentStage)
    if (foundIndex >= 0) return foundIndex
    const ratio = Math.min(1, Math.max(0, progress / 100))
    return Math.min(STAGES.length - 1, Math.floor(ratio * STAGES.length))
  }, [currentStage, progress])

  const activeStageObj = STAGES[activeStageIndex] || DEFAULT_STAGE

  // Compute display message (prioritize statusMessage if custom, or stage message)
  const targetMessage = useMemo(() => {
    if (progress >= 98) {
      return 'Design system assembled & verified! Preparing your studio workspace...'
    }
    if (progress >= 88 && activeStageIndex === STAGES.length - 1) {
      return 'Currently cleaning and polishing the design system...'
    }
    if (statusMessage && statusMessage.length > 5) {
      return statusMessage
    }
    const stageId = activeStageObj?.id || 'intent_analysis'
    return STAGE_MESSAGES[stageId] || 'Generating design system foundations...'
  }, [progress, statusMessage, activeStageObj, activeStageIndex])

  // Typewriter effect
  const [typedMessage, setTypedMessage] = useState('')

  useEffect(() => {
    let index = 0
    setTypedMessage('')
    const interval = setInterval(() => {
      if (index < targetMessage.length) {
        setTypedMessage(targetMessage.slice(0, index + 1))
        index++
      } else {
        clearInterval(interval)
      }
    }, 24)

    return () => clearInterval(interval)
  }, [targetMessage])

  return (
    <div className="w-full space-y-6 text-center animate-in fade-in-0 duration-300">
      {/* Header Titles */}
      <div className="space-y-1.5">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Generating {projectName || 'Design System'}
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto">
          Autonomous specialized agents are executing parallel synthesis, WCAG contrast verification, and quality gate audits.
        </p>
      </div>

      {/* Dynamic Typewriter Status Box */}
      <div className="rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-secondary)]/60 p-4 min-h-[58px] flex items-center justify-center shadow-inner">
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
          <span className="font-mono text-xs sm:text-sm">
            {typedMessage}
            <span className="inline-block w-1.5 h-3.5 ml-1 bg-[var(--action-primary)] animate-pulse align-middle" />
          </span>
        </div>
      </div>

      {/* Progress Bar & Percentage */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] px-1">
          <span>Overall pipeline progress</span>
          <span className="font-mono text-sm text-[var(--text-primary)] font-bold">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-tertiary)] shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-400 dark:from-emerald-500 dark:via-teal-400 dark:to-emerald-400 transition-all duration-300 ease-out rounded-full shadow-xs"
            style={{ width: `${Math.max(8, progress)}%` }}
          />
        </div>
      </div>

      {/* Pipeline Stages Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-left">
        {STAGES.map((stage, idx) => {
          const isPassed = idx < activeStageIndex || progress >= 100
          const isCurrent = idx === activeStageIndex && progress < 100
          const StageIcon = stage.icon

          return (
            <div
              key={stage.id}
              className={`flex items-center gap-2 rounded-[var(--radius-sm,6px)] p-2.5 text-xs transition-all border ${
                isPassed
                  ? 'border-emerald-300 bg-emerald-50/80 text-emerald-900 font-medium dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : isCurrent
                    ? 'border-[var(--action-primary)] bg-[var(--surface-primary)] font-semibold text-[var(--action-primary)] shadow-xs ring-1 ring-[var(--action-primary)]/30'
                    : 'border-[var(--border-default)] bg-[var(--surface-secondary)]/40 text-[var(--text-tertiary)]'
              }`}
            >
              {isPassed ? (
                <CheckCircle2
                  size={15}
                  className="text-emerald-600 dark:text-emerald-400 shrink-0"
                  strokeWidth={2.5}
                />
              ) : isCurrent ? (
                <Loader2
                  size={15}
                  className="animate-spin text-[var(--action-primary)] shrink-0"
                />
              ) : (
                <StageIcon size={14} className="shrink-0 text-[var(--text-tertiary)] opacity-60" />
              )}
              <span className="truncate text-[11px]">{stage.label}</span>
            </div>
          )
        })}
      </div>

      {/* Completion Redirect Call to Action */}
      {progress >= 100 && (
        <div className="pt-3 flex justify-center animate-in fade-in-50 duration-300">
          <button
            type="button"
            onClick={() => {
              if (projectId) {
                window.location.assign(`/projects/${projectId}`)
              }
            }}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[var(--radius-md,8px)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)] text-xs font-semibold shadow-md hover:opacity-95 transition-all cursor-pointer"
          >
            <span>Open Project Overview</span>
            <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  )
}
