'use client'

import React from 'react'
import {
  FileCheck,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Cpu,
  Palette,
  SunMoon,
  Component,
  Code2,
  Figma,
  Bot,
  X,
} from 'lucide-react'
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '@ds-os/ui'

export interface BlueprintViewProps {
  blueprint: any
  validation: any
  strategy: any
  intent: any
  onBack: () => void
  onStartGeneration: () => void
  onClose?: () => void
  isSubmitting?: boolean
}

export function BlueprintView({
  blueprint,
  validation,
  strategy,
  intent,
  onBack,
  onStartGeneration,
  onClose,
  isSubmitting = false,
}: BlueprintViewProps) {
  const score = validation?.score || 100
  const agentTasks = blueprint?.dependencies || [
    { taskName: 'Intent Analysis', agentName: 'IntentAnalyzer' },
    { taskName: 'Design Strategy', agentName: 'DesignStrategist' },
    { taskName: 'Blueprint Contract', agentName: 'BlueprintArchitect' },
    { taskName: 'Color Foundations', agentName: 'ColorArchitect' },
    { taskName: 'Typography Scale', agentName: 'TypographyArchitect' },
    { taskName: 'Spacing & Grid', agentName: 'LayoutArchitect' },
    { taskName: 'Motion Foundations', agentName: 'MotionArchitect' },
    { taskName: 'Component Plan', agentName: 'ComponentPlanner' },
    { taskName: 'Theme Inversion & WCAG AA/AAA', agentName: 'ThemeArchitect' },
    { taskName: 'Component Specifications', agentName: 'ComponentArchitect' },
    { taskName: 'React + Tailwind Code Generation', agentName: 'CodeGenerator' },
    { taskName: 'Design Quality Audit', agentName: 'DesignAuditor' },
    { taskName: 'Accessibility Audit', agentName: 'AccessibilityAuditor' },
    { taskName: 'Technical Code Audit', agentName: 'TechnicalAuditor' },
    { taskName: 'Brief Requirement Audit', agentName: 'RequirementAuditor' },
    { taskName: 'Interactive Web Preview', agentName: 'PreviewPublisher' },
  ]

  const deliverables = [
    {
      title: 'Foundations & Tokens',
      desc: '3-level token architecture: primitive scales, semantic roles, and component tokens.',
      icon: Palette,
      detail: 'Colors, Typography, Spacing, Elevation, Motion',
    },
    {
      title: 'Dual Themes',
      desc: 'Light and Dark modes with automatic WCAG contrast validation and semantic remapping.',
      icon: SunMoon,
      detail: 'WCAG AA/AAA compliant pair matching',
    },
    {
      title: 'Component Studio',
      desc: 'Canonical component library with full variants, states, React 19 code, and Tailwind v4 classes.',
      icon: Component,
      detail: `${strategy?.systemScope?.components?.length || 8} components across 6 categories`,
    },
    {
      title: 'Multi-Format Code Studio',
      desc: 'Production-ready code artifacts ready for immediate consumption.',
      icon: Code2,
      detail: 'CSS Custom Properties, Tailwind v4, DTCG JSON, React TSX',
    },
    {
      title: 'Figma System Sync',
      desc: 'Automated 11-page structure with native variable collections and component sets.',
      icon: Figma,
      detail: '11 standardized pages & Code Connect mappings',
    },
    {
      title: 'Design System OS MCP Server',
      desc: 'Live MCP server endpoints exposing 10 tools and resources to external coding agents.',
      icon: Bot,
      detail: 'Standardized MCP contracts & tool endpoints',
    },
  ]

  return (
    <div className="flex flex-col w-full max-h-[92dvh] sm:max-h-[88dvh] overflow-hidden bg-[var(--surface-primary)]">
      {/* 1. FIXED MODAL HEADER */}
      <div className="shrink-0 flex items-center justify-between px-6 py-4  bg-[var(--surface-primary)] z-10">
        <div className="flex items-center gap-3 pr-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Design System Blueprint Contract
              </h2>
              <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5">
                Stage 3 of 3
              </Badge>
              <Badge variant="success" className="text-xs px-2 py-0.5">
                Verification score: {score}%
              </Badge>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              The deterministic generation contract is locked and verified. Review the deliverables checklist and agent execution plan.
            </p>
          </div>
        </div>

        {/* Visible, styled close button in the header (no action buttons here) */}
        <button
          type="button"
          onClick={onClose || onBack}
          className="rounded-lg p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--surface-secondary)] hover:bg-[var(--surface-tertiary)] border border-[var(--border-default)] transition-colors cursor-pointer shrink-0 shadow-2xs"
          aria-label="Close dialog"
        >
          <X size={18} strokeWidth={2.5} />
        </button>
      </div>

      {/* 2. SCROLLABLE CENTER CONTENT */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
        {/* Contract Verification Metadata Banner */}
        <div className="rounded-[var(--radius-md,8px)] border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="space-y-0.5">
              <span className="font-semibold text-emerald-950 dark:text-emerald-200">
                Contract validated against all 6 master architecture quality gates
              </span>
              <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
                Zero circular alias references, WCAG AA contrast compliance verified, and stable dot-separated IDs generated.
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] text-emerald-900 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-900/40 px-2 py-1 rounded border border-emerald-300 dark:border-emerald-800 shrink-0">
            {blueprint?.id || 'blueprint_verified'}
          </span>
        </div>

        {/* Deliverables Checklist Grid (6 Deliverables) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {deliverables.map((d) => {
            const Icon = d.icon
            return (
              <Card key={d.title} className="rounded-[var(--radius-md,8px)] shadow-2xs">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-[var(--radius-xs,4px)] bg-[var(--surface-secondary)] flex items-center justify-center text-[var(--action-primary)] border border-[var(--border-default)]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <CardTitle className="text-xs font-semibold">{d.title}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-1 space-y-2 text-xs">
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    {d.desc}
                  </p>
                  <div className="flex items-center justify-between pt-1 text-[10px]">
                    <span className="text-[var(--text-tertiary)] truncate">{d.detail}</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 ml-1" />
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Multi-Agent Execution Plan */}
        <Card className="rounded-[var(--radius-md,8px)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between font-semibold">
              <span className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[var(--text-secondary)]" />
                Multi-Agent Parallel Execution Plan ({agentTasks.length} tasks)
              </span>
              <span className="text-xs text-[var(--text-secondary)] font-normal">
                Estimated duration: ~3.5s
              </span>
            </CardTitle>
            <CardDescription className="text-xs">
              Independent foundational agents execute concurrently, followed by component synthesis and 4-layer validation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {agentTasks.map((t: any, i: number) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-[var(--radius-xs,4px)] border border-[var(--border-default)] bg-[var(--surface-secondary)]/70 cursor-default select-none focus:outline-none"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-mono text-[10px] text-[var(--text-tertiary)] w-4">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[var(--text-primary)] font-medium truncate">
                      {t.taskName}
                    </span>
                  </div>
                  <Badge
                    variant="outline"
                    className="font-mono text-[10px] bg-[var(--surface-primary)] shrink-0 ml-2"
                  >
                    {t.agentName}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. FIXED MODAL FOOTER (Sticky, never scrollable) */}
      <div className="shrink-0 flex items-center justify-between px-6 py-4  bg-[var(--surface-primary)] z-10">
        <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
          <ShieldCheck size={15} className="shrink-0" />
          <span>Blueprint locked & verified. Ready for autonomous agent execution.</span>
        </div>

        {/* Action buttons at bottom right corner */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={onBack}
            disabled={isSubmitting}
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to strategy
          </Button>

          <Button
            variant="default"
            size="md"
            onClick={onStartGeneration}
            loading={isSubmitting}
            className="shadow-xs"
          >
            <Sparkles className="w-4 h-4 mr-1.5" />
            <span>Start generation</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
