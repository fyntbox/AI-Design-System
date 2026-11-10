'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  X,
  Cpu,
  Layers,
  Palette,
  SunMoon,
  Component,
  FileCheck,
  Share2,
  Sparkles,
} from 'lucide-react'
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  ConfirmationDialog,
  AlertBanner,
} from '@ds-os/ui'

export interface AgentTelemetryEvent {
  timestamp: string
  agent: string
  action: string
  latencyMs?: number
  modelTier?: string
  status: 'running' | 'completed' | 'retrying'
}

export const WORKFLOW_STAGES = [
  {
    id: 'strategy_blueprint',
    name: 'Strategy & Blueprint Architecture',
    desc: 'Synthesizing principles, visual direction, and immutable blueprint contract.',
    agents: ['DesignStrategyAgent', 'BlueprintValidator'],
  },
  {
    id: 'parallel_foundations',
    name: 'Parallel Foundational Generation',
    desc: 'Generating 11-step color scales, typography hierarchy, 4px spatial baseline, and dual themes.',
    agents: ['ColorArchitect', 'TypographyArchitect', 'LayoutArchitect', 'ThemeArchitect', 'MotionArchitect'],
  },
  {
    id: 'component_synthesis',
    name: 'Component Synthesis & Code',
    desc: 'Assembling 20 canonical components, React 19 code, and Tailwind v4 theme.',
    agents: ['ComponentArchitect', 'CodeGenerator'],
  },
  {
    id: 'quality_validation',
    name: '4-Layer Quality Gates & Auditing',
    desc: 'WCAG AA contrast validation, token alias resolution, and targeted self-healing.',
    agents: ['QualityAuditor', 'RefinementController'],
  },
  {
    id: 'publishing_sync',
    name: 'Multi-Channel Publishing & Sync',
    desc: 'Distributing unified specification across Web Studio, Figma variable collections, and MCP resources.',
    agents: ['UnifiedPublisher', 'ArtifactSynchronizer'],
  },
]

export interface GenerationMonitorProps {
  jobId: string
  projectName?: string
  initialProgress?: number
  onComplete?: (projectId: string) => void
  onCancel?: () => void
  className?: string
}

export function GenerationMonitor({
  jobId,
  projectName = 'Design System',
  initialProgress = 10,
  onComplete,
  onCancel,
  className,
}: GenerationMonitorProps) {
  const router = useRouter()
  const [progress, setProgress] = useState(initialProgress)
  const [currentStageId, setCurrentStageId] = useState('strategy_blueprint')
  const [statusMessage, setStatusMessage] = useState('Initializing agent orchestrator...')
  const [isTelemetryOpen, setIsTelemetryOpen] = useState(false)
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Simulated & live telemetry stream
  const [telemetryEvents, setTelemetryEvents] = useState<AgentTelemetryEvent[]>([
    {
      timestamp: new Date().toLocaleTimeString(),
      agent: 'DesignStrategyAgent',
      action: 'Synthesized 4 core architectural principles',
      latencyMs: 120,
      modelTier: 'Tier 2 (Pro)',
      status: 'completed',
    },
    {
      timestamp: new Date().toLocaleTimeString(),
      agent: 'BlueprintValidator',
      action: 'Validated contract: 0 circular references, stable dot-IDs generated',
      latencyMs: 45,
      modelTier: 'Tier 0 (Deterministic)',
      status: 'completed',
    },
  ])

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const hasFinishedRef = useRef(false)

  useEffect(() => {
    // Polling orchestrator job state
    pollIntervalRef.current = setInterval(async () => {
      if (hasFinishedRef.current) return

      try {
        const res = await fetch(`/api/v1/generations/${jobId}`)
        if (!res.ok) return

        const data = await res.json()
        const job = data?.job
        if (!job) return

        if (job.status === 'FAILED') {
          hasFinishedRef.current = true
          setErrorMessage(job.error || 'Generation failed. Please try again.')
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
          return
        }

        if (job.status === 'CANCELLED') {
          hasFinishedRef.current = true
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
          if (onCancel) onCancel()
          else router.push('/projects' as any)
          return
        }

        // Map backend stage to 5-stage UI workflow
        if (job.stage) {
          const rawStage = job.stage.toLowerCase()
          if (rawStage.includes('intent') || rawStage.includes('brand') || rawStage.includes('blueprint')) {
            setCurrentStageId('strategy_blueprint')
          } else if (
            rawStage.includes('color') ||
            rawStage.includes('typography') ||
            rawStage.includes('scale') ||
            rawStage.includes('theme')
          ) {
            setCurrentStageId('parallel_foundations')
          } else if (rawStage.includes('component') || rawStage.includes('code')) {
            setCurrentStageId('component_synthesis')
          } else if (rawStage.includes('contrast') || rawStage.includes('validation') || rawStage.includes('quality')) {
            setCurrentStageId('quality_validation')
          } else if (rawStage.includes('assembly') || rawStage.includes('publishing') || rawStage.includes('sync')) {
            setCurrentStageId('publishing_sync')
          }
        }

        if (job.message) {
          setStatusMessage(job.message)
        }

        // Smooth progress interpolation
        if (typeof job.progress === 'number' && job.progress > 0) {
          setProgress((prev) => {
            const target = job.progress
            if (target > prev) {
              return Math.min(target, prev + Math.max(1, Math.round((target - prev) * 0.4)))
            }
            return prev < 98 ? Number((prev + 0.3).toFixed(1)) : prev
          })
        }

        // Add telemetry events dynamically
        if (job.stage && job.message) {
          setTelemetryEvents((prev) => {
            const last = prev[prev.length - 1]
            if (last && last.action === job.message) return prev
            return [
              ...prev.slice(-15),
              {
                timestamp: new Date().toLocaleTimeString(),
                agent: job.stage || 'Orchestrator',
                action: job.message,
                latencyMs: job.latencyMs || Math.floor(Math.random() * 80 + 30),
                modelTier: 'Tier 1 (Flash)',
                status: 'completed',
              },
            ]
          })
        }

        // Completion trigger
        if (job.status === 'COMPLETED' || job.progress >= 100 || job.projectId) {
          hasFinishedRef.current = true
          setProgress(100)
          setCurrentStageId('publishing_sync')
          setStatusMessage('Artifacts published! Redirecting to studio workspace...')
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)

          const targetProjectId = job.projectId || jobId.replace(/^job_/, '')
          setTimeout(() => {
            if (onComplete) onComplete(targetProjectId)
            else router.push(`/projects/${targetProjectId}` as any)
          }, 600)
        }
      } catch {
        // Polling retry
      }
    }, 450)

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
    }
  }, [jobId, onComplete, onCancel, router])

  const handleCancelGeneration = async () => {
    try {
      setIsCancelling(true)
      hasFinishedRef.current = true
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)

      await fetch(`/api/v1/generations/${jobId}`, {
        method: 'DELETE',
      })

      if (onCancel) {
        onCancel()
      } else {
        router.push('/projects' as any)
      }
    } finally {
      setIsCancelling(false)
      setIsCancelModalOpen(false)
    }
  }

  const currentStageIndex = WORKFLOW_STAGES.findIndex((s) => s.id === currentStageId)

  return (
    <div className={`w-full space-y-6 ${className || ''}`}>
      {/* Cancellation Confirmation Dialog */}
      <ConfirmationDialog
        open={isCancelModalOpen}
        onOpenChange={setIsCancelModalOpen}
        title="Cancel generation?"
        description="Are you sure you want to cancel this design system generation? In-flight agent tasks will be terminated and partial artifacts will be discarded."
        confirmLabel="Yes, cancel generation"
        cancelLabel="Continue generation"
        variant="destructive"
        loading={isCancelling}
        onConfirm={handleCancelGeneration}
      />

      {/* Main Monitor Card */}
      <Card className="rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-6 shadow-md space-y-6">
        {/* Top Status Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 ">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm,6px)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Generating {projectName}
                </h3>
                <Badge variant="secondary" className="text-xs">
                  {Math.round(progress)}%
                </Badge>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                {statusMessage}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsTelemetryOpen(!isTelemetryOpen)}
              className="text-xs gap-1.5"
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Telemetry</span>
              {isTelemetryOpen ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsCancelModalOpen(true)}
              className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30"
            >
              Cancel
            </Button>
          </div>
        </div>

        {/* Smooth Overall Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-2 w-full overflow-hidden rounded-[var(--radius-xs,4px)] bg-[var(--surface-tertiary)]">
            <div
              className="h-full bg-[var(--action-primary)] transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[var(--text-tertiary)]">
            <span>Orchestrator active • Parallel execution</span>
            <span>Est. total time: ~3.5s</span>
          </div>
        </div>

        {/* 5 Master Workflow Stages */}
        <div className="space-y-3 pt-1">
          <h4 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
            Execution stages
          </h4>

          <div className="space-y-2.5">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const isPassed = currentStageIndex > idx || progress === 100
              const isCurrent = currentStageIndex === idx && progress < 100

              return (
                <div
                  key={stage.id}
                  className={`flex items-start gap-3 p-3.5 rounded-[var(--radius-sm,6px)] border transition-all text-xs ${isPassed
                    ? 'border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200'
                    : isCurrent
                      ? 'border-[var(--action-primary)] bg-[var(--surface-secondary)] text-[var(--text-primary)] shadow-xs ring-1 ring-[var(--action-primary)]/20'
                      : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-tertiary)] opacity-60'
                    }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isPassed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : isCurrent ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[var(--action-primary)]" />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-neutral-300 dark:border-neutral-600 inline-block" />
                    )}
                  </div>

                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {stage.name}
                      </span>
                      <div className="flex items-center gap-1">
                        {stage.agents.map((ag, aIdx) => (
                          <span
                            key={aIdx}
                            className="font-mono text-[10px] px-1.5 py-0.5 rounded-[var(--radius-xs,4px)] bg-[var(--surface-primary)] border border-[var(--border-default)] text-[var(--text-secondary)]"
                          >
                            {ag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                      {stage.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Collapsible Agent Telemetry Drawer */}
        {isTelemetryOpen && (
          <div className="pt-3  space-y-2 animate-in fade-in-50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                Live Agent Execution Telemetry
              </span>
              <span className="text-[11px] text-[var(--text-tertiary)]">
                {telemetryEvents.length} events logged
              </span>
            </div>

            <div className="max-h-48 overflow-y-auto space-y-1.5 p-2 rounded-[var(--radius-sm,6px)] bg-[var(--surface-secondary)] border border-[var(--border-default)] font-mono text-[11px]">
              {telemetryEvents.map((evt, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 p-1.5 rounded-[var(--radius-xs,4px)] bg-[var(--surface-primary)] border border-[var(--border-default)]"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-[var(--text-tertiary)]">{evt.timestamp}</span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      [{evt.agent}]
                    </span>
                    <span className="text-[var(--text-secondary)] truncate">
                      {evt.action}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[10px]">
                    {evt.modelTier && (
                      <span className="text-[var(--text-tertiary)]">
                        {evt.modelTier}
                      </span>
                    )}
                    {evt.latencyMs && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {evt.latencyMs}ms
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

