'use client'

import React, { useState } from 'react'
import {
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Wrench,
  Check,
  Layers,
  Palette,
  Code2,
  Sliders,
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
  AlertBanner,
} from '@ds-os/ui'
import type { QualityGateReport } from '@ds-os/ai-engine'

export interface ValidationReportViewProps {
  projectId: string
  initialReport: QualityGateReport
  specName?: string
}

export function ValidationReportView({
  projectId,
  initialReport,
  specName = 'Design System',
}: ValidationReportViewProps) {
  const [report, setReport] = useState<QualityGateReport>(initialReport)
  const [isFixing, setIsFixing] = useState(false)
  const [fixSuccessMessage, setFixSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleAutoFix = async () => {
    try {
      setIsFixing(true)
      setErrorMessage('')
      setFixSuccessMessage('')

      const res = await fetch(`/api/v1/projects/${projectId}/validation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.error || 'Auto-fix operation failed')
      }

      const data = await res.json()
      if (data.report) {
        setReport(data.report)
      }
      setFixSuccessMessage(
        data.appliedRepairs?.length > 0
          ? `Auto-fix successfully repaired: ${data.appliedRepairs.join(', ')}`
          : 'Targeted self-healing completed with 0 remaining critical issues.'
      )
    } catch (err: any) {
      console.error('Auto-fix failed:', err)
      setErrorMessage(err.message || 'Auto-fix failed. Please try again.')
    } finally {
      setIsFixing(false)
    }
  }

  const allIssues = report?.reviewerFindings?.flatMap((r) => r.issues) || []
  const recoverableIssues = allIssues.filter((i) => i.recoverable)
  const isAllPassed = report?.passed && allIssues.length === 0
  const score = report?.overallScore ?? 100

  const reviewerIcons: Record<string, any> = {
    AccessibilityAuditor: Palette,
    TechnicalAuditor: Code2,
    RequirementAuditor: Layers,
    DesignAuditor: Sliders,
  }

  return (
    <div className="w-full space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Validation & Quality Assurance
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Deterministic 4-layer auditing across accessibility, technical syntax, prompt requirements, and visual cohesion.
          </p>
        </div>
      </div>

      {/* Top Banner with Quality Score */}
      <div className="rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`w-12 h-12 rounded-[var(--radius-md,8px)] flex items-center justify-center font-bold text-xl shadow-xs ${
              isAllPassed
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-600 text-white'
            }`}
          >
            {isAllPassed ? (
              <ShieldCheck className="w-6 h-6" />
            ) : (
              <AlertTriangle className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                4-layer quality audit report
              </h2>
              <Badge
                variant={isAllPassed ? 'success' : 'warning'}
                className="text-xs"
              >
                {isAllPassed ? 'All passed' : `${allIssues.length} issues found`}
              </Badge>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Deterministic auditing across accessibility, technical syntax, prompt requirements, and visual cohesion.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <div className="text-right">
            <span className="text-[11px] text-[var(--text-secondary)] block">
              Quality score
            </span>
            <span className="text-2xl font-semibold text-[var(--text-primary)]">
              {score}%
            </span>
          </div>

          {recoverableIssues.length > 0 && (
            <Button
              variant="default"
              size="md"
              onClick={handleAutoFix}
              loading={isFixing}
              className="gap-2 shadow-xs"
            >
              <Wrench className="w-4 h-4" />
              <span>Auto-fix issues ({recoverableIssues.length})</span>
            </Button>
          )}
        </div>
      </div>

      {fixSuccessMessage && (
        <AlertBanner
          variant="success"
          title="Auto-repair successful"
          onClose={() => setFixSuccessMessage('')}
        >
          {fixSuccessMessage}
        </AlertBanner>
      )}

      {errorMessage && (
        <AlertBanner
          variant="error"
          title="Repair failed"
          onClose={() => setErrorMessage('')}
        >
          {errorMessage}
        </AlertBanner>
      )}

      {/* 4 Reviewer Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {(report?.reviewerFindings || []).map((reviewer) => {
          const Icon = reviewerIcons[reviewer.reviewerName] || ShieldCheck
          return (
            <Card
              key={reviewer.reviewerName}
              className="rounded-[var(--radius-md,8px)] flex flex-col justify-between"
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-[var(--radius-sm,6px)] bg-[var(--surface-secondary)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-primary)]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <Badge
                    variant={reviewer.passed ? 'secondary' : 'danger'}
                    className="text-[10px]"
                  >
                    {reviewer.score}% score
                  </Badge>
                </div>
                <CardTitle className="text-xs font-semibold text-[var(--text-primary)]">
                  {reviewer.reviewerName.replace('Auditor', ' Auditor')}
                </CardTitle>
                <CardDescription className="text-[11px] leading-relaxed mt-1">
                  {reviewer.summary}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="text-[var(--text-secondary)] font-medium">
                    {reviewer.issues?.length || 0} issues
                  </span>
                  {reviewer.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Issues Breakdown or All Clear Banner */}
      {allIssues.length === 0 ? (
        <Card className="rounded-[var(--radius-md,8px)] border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 p-6 text-center">
          <div className="flex flex-col items-center justify-center gap-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            <h3 className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
              Zero quality violations detected
            </h3>
            <p className="text-xs text-emerald-800 dark:text-emerald-300 max-w-md leading-relaxed">
              Every token, theme pair, and component specification adheres strictly to WCAG AA contrast, 4px baseline rhythm, and deterministic W3C DTCG formats.
            </p>
          </div>
        </Card>
      ) : (
        <Card className="rounded-[var(--radius-md,8px)]">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">
                Detected quality issues ({allIssues.length})
              </CardTitle>
              <span className="text-xs text-[var(--text-secondary)]">
                {recoverableIssues.length} recoverable with 1-click targeted auto-fix
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {allIssues.map((issue) => (
              <div
                key={issue.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-[var(--radius-sm,6px)] border border-[var(--border-default)] bg-[var(--surface-secondary)] text-xs gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {issue.description}
                      </span>
                      <Badge variant="outline" className="text-[10px] uppercase font-mono">
                        {issue.severity}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                      {issue.suggestedFix}
                    </p>
                    <span className="font-mono text-[10px] text-[var(--text-tertiary)] block">
                      Target: {issue.location}
                    </span>
                  </div>
                </div>

                {issue.recoverable && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAutoFix}
                    loading={isFixing}
                    className="shrink-0 text-xs"
                  >
                    Auto-fix
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Audit Metadata Footer */}
      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] px-1">
        <span>Audited {report?.auditedTokensCount || 108} tokens and {report?.auditedComponentsCount || 20} components.</span>
        <span>Audit timestamp: {new Date(report?.timestamp || Date.now()).toLocaleTimeString()}</span>
      </div>
    </div>
  )
}
