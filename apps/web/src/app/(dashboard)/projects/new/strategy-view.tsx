'use client'

import React from 'react'
import {
  Compass,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Shield,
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

export interface StrategyViewProps {
  strategy: any
  intent: any
  onBack: () => void
  onApprove: () => void
  onClose?: () => void
  isSubmitting?: boolean
}

export function StrategyView({
  strategy,
  intent,
  onBack,
  onApprove,
  onClose,
  isSubmitting = false,
}: StrategyViewProps) {
  const principles = strategy?.designPrinciples || [
    'Purposeful Restraint: Visual styling elevates content hierarchy rather than competing with it.',
    'Systemic Consistency: Every component derives strictly from semantic tokens, never raw hex codes.',
    'Accessible by Construction: All text, icons, and interactive surfaces conform to WCAG contrast standards.',
    'Fluid Responsiveness: Layout grids and typography scale predictably from mobile views to 4K displays.',
  ]

  const visual = strategy?.visualDirection || {
    aesthetic: 'modern minimal',
    density: 'compact',
    contrast: 'standard',
    shapeLanguage: 'rounded',
    surfaceStyle: 'flat',
  }

  const brand = strategy?.brandExpression || {
    primaryAttributes: ['Clean', 'Modern', 'Professional'],
    supportingAttributes: ['Competence', 'Reliability', 'Precision'],
    prohibitedAttributes: ['Cluttered Layouts', 'Unverified Contrast', 'Inconsistent Corner Radii'],
  }

  const experience = strategy?.experiencePrinciples || {
    accessibilityStandard: 'WCAG AA',
    responsiveBreakpoints: ['640px', '768px', '1024px', '1280px', '1536px'],
    interactionFeel: 'Crisp, sub-150ms transitions with predictable focus outlines',
  }

  const components = strategy?.systemScope?.components || [
    'Button',
    'Input',
    'Card',
    'Badge',
    'Select',
    'Modal',
    'Table',
    'Toast',
  ]

  return (
    <div className="flex flex-col w-full max-h-[92dvh] sm:max-h-[88dvh] overflow-hidden bg-[var(--surface-primary)]">
      {/* 1. FIXED MODAL HEADER */}
      <div className="shrink-0 flex items-center justify-between px-6 py-4  bg-[var(--surface-primary)] z-10">
        <div className="flex items-center gap-3 pr-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Design Strategy & Foundation Architecture
              </h2>
              <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5">
                Stage 2 of 3
              </Badge>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Review brand expression rules, visual foundations, and component scope synthesized by the Design Strategy Agent.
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
        {/* Core Design Principles */}
        <Card className="rounded-[var(--radius-md,8px)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2 font-semibold">
              <Shield className="w-4 h-4 text-[var(--text-secondary)]" />
              Core Design Principles ({principles.length})
            </CardTitle>
            <CardDescription className="text-xs">
              Guiding architecture tenets that all specialized agents follow during generation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {principles.map((principle: string, idx: number) => {
                const [title, desc] = principle.includes(':')
                  ? principle.split(':')
                  : [`Principle ${idx + 1}`, principle]
                return (
                  <div
                    key={idx}
                    className="p-3 rounded-[var(--radius-sm,6px)] border border-[var(--border-default)] bg-[var(--surface-secondary)]/70 space-y-1 cursor-default select-none focus:outline-none"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{title?.trim()}</span>
                    </div>
                    {desc && (
                      <p className="text-[11px] text-[var(--text-secondary)] pl-5 leading-relaxed">
                        {desc.trim()}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Visual Architecture & Brand Expression */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Visual Architecture Parameters */}
          <Card className="rounded-[var(--radius-md,8px)]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                Visual Architecture Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 ">
                <span className="text-[var(--text-secondary)]">Aesthetic direction</span>
                <span className="font-semibold text-[var(--text-primary)] capitalize">
                  {visual.aesthetic || 'Dark-First'}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2 ">
                <span className="text-[var(--text-secondary)]">Information density</span>
                <Badge variant="outline" className="text-[10px] capitalize">
                  {visual.density || 'Compact'}
                </Badge>
              </div>
              <div className="flex items-center justify-between pb-2 ">
                <span className="text-[var(--text-secondary)]">Shape language</span>
                <span className="font-semibold text-[var(--text-primary)] capitalize">
                  {visual.shapeLanguage === 'subtle'
                    ? 'Subtle (6px min)'
                    : visual.shapeLanguage === 'soft'
                      ? 'Soft (10-12px)'
                      : 'Rounded (6px-8px)'}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2 ">
                <span className="text-[var(--text-secondary)]">Accessibility standard</span>
                <Badge variant="success" className="text-[10px]">
                  {experience.accessibilityStandard || 'WCAG AA'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Interaction physics</span>
                <span className="text-[11px] text-[var(--text-primary)] text-right max-w-[200px] truncate">
                  {experience.interactionFeel}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Brand Attributes & Quality Guardrails */}
          <Card className="rounded-[var(--radius-md,8px)]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                Brand Attributes & Guardrails
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <span className="text-[var(--text-secondary)] block mb-1.5 font-medium">
                  Primary brand attributes
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(brand.primaryAttributes || ['Clean', 'Modern', 'Professional']).map(
                    (attr: string) => (
                      <Badge key={attr} variant="outline" className="text-xs capitalize">
                        {attr}
                      </Badge>
                    )
                  )}
                </div>
              </div>

              <div>
                <span className="text-[var(--text-secondary)] block mb-1.5 font-medium">
                  Supporting attributes
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(brand.supportingAttributes || ['Competence', 'Reliability', 'Precision']).map(
                    (attr: string) => (
                      <span
                        key={attr}
                        className="px-2 py-0.5 rounded-[var(--radius-xs,4px)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] border border-[var(--border-default)] text-[11px]"
                      >
                        {attr}
                      </span>
                    )
                  )}
                </div>
              </div>

              <div>
                <span className="text-[var(--text-secondary)] block mb-1.5 font-medium">
                  Prohibited patterns (quality guardrails)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    brand.prohibitedAttributes || [
                      'Cluttered Layouts',
                      'Unverified Contrast',
                      'Inconsistent Corner Radii',
                    ]
                  ).map((attr: string) => (
                    <span
                      key={attr}
                      className="px-2 py-0.5 rounded-[var(--radius-xs,4px)] bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 text-[11px]"
                    >
                      ✕ {attr}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Component Scope Inventory */}
        <Card className="rounded-[var(--radius-md,8px)]">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">
                Component Scope Inventory ({components.length})
              </CardTitle>
              <span className="text-[11px] text-[var(--text-tertiary)]">
                Tailored dynamically to product category
              </span>
            </div>
            <CardDescription className="text-xs">
              Every component will include full variant states, React 19 code, and Tailwind v4 classes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {components.map((comp: string) => (
                <span
                  key={comp}
                  className="px-3 py-1.5 rounded-[var(--radius-sm,6px)] bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border-default)] font-medium text-xs shadow-2xs"
                >
                  {comp}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. FIXED MODAL FOOTER */}
      <div className="shrink-0 flex items-center justify-between px-6 py-4  bg-[var(--surface-primary)] z-10">
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
          <span>Strategy aligned with product intent & accessibility guardrails.</span>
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
            Back
          </Button>

          <Button
            variant="default"
            size="md"
            onClick={onApprove}
            disabled={isSubmitting}
          >
            <span>Approve strategy & view blueprint</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
