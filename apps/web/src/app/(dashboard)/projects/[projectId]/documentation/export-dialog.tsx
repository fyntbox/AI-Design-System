'use client'

import * as React from 'react'
import {
  Download,
  FileText,
  FileCode,
  Package,
  CheckCircle2,
  X,
  Loader2,
  FileSpreadsheet,
} from 'lucide-react'
import { Button, Badge } from '@ds-os/ui'

export interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  projectName: string
  version: string
  totalComponents: number
}

export type ExportFormat = 'zip' | 'markdown' | 'json' | 'pdf'

export function ExportDialog({
  open,
  onOpenChange,
  projectId,
  projectName,
  version,
  totalComponents,
}: ExportDialogProps) {
  const [selectedFormat, setSelectedFormat] = React.useState<ExportFormat>('zip')
  const [includeDiagrams, setIncludeDiagrams] = React.useState(true)
  const [includeFigma, setIncludeFigma] = React.useState(true)
  const [includeAgentDocs, setIncludeAgentDocs] = React.useState(true)
  const [isExporting, setIsExporting] = React.useState(false)

  if (!open) return null

  const handleDownload = async () => {
    setIsExporting(true)

    try {
      if (selectedFormat === 'json') {
        const res = await fetch(`/api/v1/projects/${projectId}/tokens?format=dtcg`)
        if (!res.ok) throw new Error('Failed to fetch JSON tokens')
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${projectName.toLowerCase().replace(/\s+/g, '-')}-canonical-spec.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      } else if (selectedFormat === 'pdf') {
        // Trigger print-formatted document view
        window.open(`/api/v1/projects/${projectId}/documentation/export?format=pdf`, '_blank')
      } else {
        // ZIP or Markdown Suite (both packaged as bundle archive)
        const res = await fetch(`/api/v1/projects/${projectId}/documentation/export`)
        if (!res.ok) throw new Error('Failed to build download archive')
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${projectName.toLowerCase().replace(/\s+/g, '-')}-v${version}-documentation.zip`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      }
    } catch (err) {
      console.error('Export error:', err)
    } finally {
      setIsExporting(false)
      onOpenChange(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)] backdrop-blur-xs animate-in fade-in-0"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isExporting) onOpenChange(false)
      }}
    >
      <div className="relative w-full max-w-lg rounded-[var(--radius-lg,12px)] border border-[var(--border-default)] bg-[var(--bg-modal)] shadow-2xl p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 ">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Export Documentation Suite
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Select output targets for {projectName} (v{version})
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={isExporting}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--surface-secondary)] hover:bg-[var(--surface-tertiary)] transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Format Selection Cards */}
        <div className="space-y-2.5">
          <label className="text-xs font-semibold text-[var(--text-primary)]">
            Export Format Target
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                id: 'zip',
                title: 'Complete ZIP Package',
                desc: 'Portable bundle (MD, Code, Figma, MCP)',
                icon: Package,
                badge: 'Recommended',
              },
              {
                id: 'markdown',
                title: 'Markdown Suite',
                desc: '12 standard sections + component specs',
                icon: FileText,
                badge: 'Git Ready',
              },
              {
                id: 'json',
                title: 'Canonical JSON Spec',
                desc: 'Machine-readable tokens & dimensions',
                icon: FileCode,
                badge: 'Zero Drift',
              },
              {
                id: 'pdf',
                title: 'Printable PDF Guide',
                desc: 'Structured print layout with swatches',
                icon: FileSpreadsheet,
                badge: 'Executive',
              },
            ].map((f) => {
              const isSelected = selectedFormat === f.id
              const Icon = f.icon
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFormat(f.id as ExportFormat)}
                  className={`flex flex-col items-start p-3 rounded-[var(--radius-md,8px)] border text-left transition-all cursor-pointer ${isSelected
                    ? 'border-[var(--action-primary)] bg-[var(--surface-secondary)] shadow-xs'
                    : 'border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--surface-primary)]'
                    }`}
                >
                  <div className="flex items-center justify-between w-full mb-1.5">
                    <Icon size={16} className={isSelected ? 'text-[var(--action-primary)]' : 'text-[var(--text-tertiary)]'} />
                    <Badge variant={isSelected ? 'default' : 'secondary'} className="text-[9px] px-1.5 py-0.2">
                      {f.badge}
                    </Badge>
                  </div>
                  <span className="text-xs font-semibold text-[var(--text-primary)]">{f.title}</span>
                  <span className="text-[10px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">{f.desc}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Options */}
        <div className="space-y-2 pt-2 ">
          <label className="text-xs font-semibold text-[var(--text-primary)]">
            Included Module Options
          </label>
          <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeDiagrams}
                onChange={(e) => setIncludeDiagrams(e.target.checked)}
                className="rounded text-neutral-900 cursor-pointer"
              />
              <span>Generate Scalable SVG Anatomy Diagrams ({totalComponents} components)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeFigma}
                onChange={(e) => setIncludeFigma(e.target.checked)}
                className="rounded text-neutral-900 cursor-pointer"
              />
              <span>Include Figma Code Connect (`*.figma.tsx`) mappings</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeAgentDocs}
                onChange={(e) => setIncludeAgentDocs(e.target.checked)}
                className="rounded text-neutral-900 cursor-pointer"
              />
              <span>Include Machine-Readable `AGENTS.md` for AI Coding Agents</span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 ">
          <div className="flex items-center gap-1.5 text-xs text-emerald-600">
            <CheckCircle2 size={13} />
            <span>100% Deterministic Validated</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isExporting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleDownload}
              disabled={isExporting}
              className="gap-2 bg-[var(--button-primary-bg)] text-[var(--button-primary-text)] hover:bg-[var(--interactive-primary-hover)] active:bg-[var(--interactive-primary-pressed)] cursor-pointer"
            >
              {isExporting ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Packaging...</span>
                </>
              ) : (
                <>
                  <Download size={13} />
                  <span>Download Package</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

