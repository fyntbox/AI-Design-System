'use client'

import React, { useState, useMemo } from 'react'
import {
  Code2,
  Copy,
  Check,
  Download,
  Terminal,
  FileCode,
  FileText,
  FileJson,
  Layers,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Boxes,
  Loader2,
  FolderTree,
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

export interface CodeStudioProps {
  projectId: string
  projectName: string
  version: string
  initialFiles: Record<string, string>
}

export function CodeStudio({
  projectId,
  projectName,
  version,
  initialFiles,
}: CodeStudioProps) {
  const [files, setFiles] = useState<Record<string, string>>(initialFiles)
  const fileKeys = useMemo(() => Object.keys(files), [files])

  // Active selected file
  const [selectedFile, setSelectedFile] = useState<string>(() => {
    return fileKeys.find((k) => k.endsWith('variables.css')) || fileKeys[0] || 'styles/variables.css'
  })

  const [copied, setCopied] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [activeTabGroup, setActiveTabGroup] = useState<
    'all' | 'styles' | 'tokens' | 'components' | 'docs'
  >('all')

  const currentContent = files[selectedFile] || ''

  // Filter file list by tab group
  const filteredFiles = useMemo(() => {
    return fileKeys.filter((f) => {
      if (activeTabGroup === 'styles') return f.startsWith('styles/')
      if (activeTabGroup === 'tokens') return f.startsWith('tokens/')
      if (activeTabGroup === 'components') return f.startsWith('components/')
      if (activeTabGroup === 'docs') return f.startsWith('docs/') || f === 'package.json' || f === 'README.md'
      return true
    })
  }, [fileKeys, activeTabGroup])

  // Language type badge
  const fileLanguage = useMemo(() => {
    if (selectedFile.endsWith('.css')) return 'CSS'
    if (selectedFile.endsWith('.json')) return 'JSON'
    if (selectedFile.endsWith('.tsx') || selectedFile.endsWith('.ts')) return 'TypeScript'
    if (selectedFile.endsWith('.md')) return 'Markdown'
    return 'Text'
  }, [selectedFile])

  // File size calculation
  const fileSizeStr = useMemo(() => {
    const bytes = new Blob([currentContent]).size
    if (bytes < 1024) return `${bytes} B`
    return `${(bytes / 1024).toFixed(1)} KB`
  }, [currentContent])

  const lineCount = useMemo(() => {
    return currentContent.split('\n').length
  }, [currentContent])

  const handleCopy = () => {
    navigator.clipboard?.writeText(currentContent).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadZip = () => {
    setIsDownloading(true)
    const downloadUrl = `/api/v1/projects/${projectId}/export/zip`
    const link = document.createElement('a')
    link.href = downloadUrl
    link.setAttribute('download', `${projectName.toLowerCase().replace(/\s+/g, '-')}-v${version}.zip`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => setIsDownloading(false), 1500)
  }

  return (
    <div className="w-full pb-16 space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Code Studio & Distribution Bundle
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Production-ready CSS Custom Properties, Tailwind CSS v4 themes, W3C DTCG tokens, and React components.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="h-8 px-3 text-xs gap-1.5"
          >
            {copied ? (
              <>
                <Check size={13} className="text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={13} />
                <span>Copy File</span>
              </>
            )}
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleDownloadZip}
            disabled={isDownloading}
            className="h-8 px-3.5 text-xs gap-1.5 bg-[var(--action-primary)] text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)]"
          >
            {isDownloading ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Building Bundle...</span>
              </>
            ) : (
              <>
                <Download size={13} />
                <span>Download Complete ZIP</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Target Category Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'all', label: 'All Files', count: fileKeys.length },
          { id: 'styles', label: 'CSS & Themes', count: fileKeys.filter((k) => k.startsWith('styles/')).length },
          { id: 'tokens', label: 'W3C DTCG Tokens', count: fileKeys.filter((k) => k.startsWith('tokens/')).length },
          { id: 'components', label: 'React Components', count: fileKeys.filter((k) => k.startsWith('components/')).length },
          { id: 'docs', label: 'Docs & Manifests', count: fileKeys.filter((k) => k.startsWith('docs/') || k === 'package.json' || k === 'README.md').length },
        ].map((tab) => {
          const isSelected = activeTabGroup === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                const nextTab = tab.id as any
                setActiveTabGroup(nextTab)
                const matching = fileKeys.filter((f) => {
                  if (nextTab === 'styles') return f.startsWith('styles/')
                  if (nextTab === 'tokens') return f.startsWith('tokens/')
                  if (nextTab === 'components') return f.startsWith('components/')
                  if (nextTab === 'docs') return f.startsWith('docs/') || f === 'package.json' || f === 'README.md'
                  return true
                })
                if (matching.length > 0 && !matching.includes(selectedFile)) {
                  setSelectedFile(matching[0]!)
                }
              }}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${isSelected
                  ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
                  : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
            >
              <span>{tab.label}</span>
              <span
                className={`inline-flex items-center justify-center min-w-[18px] px-1.5 py-0.5 rounded-full text-[10px] font-medium ${isSelected ? 'bg-[var(--action-primary-foreground)]/20 text-[var(--action-primary-foreground)]' : 'bg-[var(--surface-tertiary)] text-[var(--text-tertiary)]'
                  }`}
              >
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* 2-Column Code Viewer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ============================================================
            COLUMN 1: File Tree Navigator (3 cols)
            ============================================================ */}
        <div className="lg:col-span-3 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold  tracking-wider text-[var(--text-tertiary)]">
              Package Tree ({filteredFiles.length})
            </span>
          </div>

          <div className="max-h-[640px] overflow-y-auto space-y-1 pr-1 rounded-[var(--radius-lg)] border border-[var(--border-default)] p-2 bg-[var(--surface-primary)]">
            {filteredFiles.map((file) => {
              const isSelected = file === selectedFile
              let Icon = FileCode
              if (file.endsWith('.json')) Icon = FileJson
              if (file.endsWith('.md')) Icon = FileText

              return (
                <button
                  key={file}
                  type="button"
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left rounded-[var(--radius-sm)] px-2.5 py-2 transition-all flex items-center justify-between cursor-pointer border ${isSelected
                      ? 'border-[var(--action-primary)] bg-[var(--surface-secondary)] shadow-xs'
                      : 'border-transparent hover:border-[var(--border-default)] hover:bg-[var(--surface-secondary)]'
                    }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon size={14} className="text-[var(--text-tertiary)] shrink-0" />
                    <span className="font-mono text-xs text-[var(--text-primary)] truncate">
                      {file}
                    </span>
                  </div>
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* ============================================================
            COLUMN 2: Code Editor Preview Canvas (9 cols)
            ============================================================ */}
        <div className="lg:col-span-9 space-y-4">
          <Card className="border-[var(--border-default)] overflow-hidden">
            {/* File Info Breadcrumb Bar */}
            <div className="flex items-center justify-between bg-[var(--surface-primary)] px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-primary)]">
                <FolderTree size={14} className="text-[var(--text-tertiary)]" />
                <span className="font-semibold">{selectedFile}</span>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px] font-mono">
                  {fileLanguage}
                </Badge>
                <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
                  {lineCount} lines • {fileSizeStr}
                </span>
              </div>
            </div>

            {/* Code Content Container */}
            <div className="relative bg-neutral-950 p-4 overflow-x-auto max-h-[580px] font-mono text-xs text-neutral-100 leading-relaxed">
              <pre className="grid grid-cols-[auto_1fr] gap-4">
                {/* Line numbers */}
                <div className="select-none text-neutral-600 text-right pr-2 border-r border-neutral-800">
                  {currentContent.split('\n').map((_, idx) => (
                    <div key={idx + 1}>{idx + 1}</div>
                  ))}
                </div>
                {/* Code body */}
                <div className="overflow-x-auto whitespace-pre">
                  {currentContent}
                </div>
              </pre>
            </div>
          </Card>

          {/* Integration Quick Start Guide */}
          <Card className="border-[var(--border-default)] p-4 bg-[var(--surface-secondary)]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-[var(--action-primary)]" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Quick Integration Guide: Next.js + Tailwind CSS v4
                </span>
              </div>
              <Badge variant="secondary" className="text-[10px]">
                Copy & Paste
              </Badge>
            </div>

            <div className="rounded border border-[var(--border-default)] bg-neutral-900 p-3 text-[11px] font-mono text-neutral-100">
              <code>
                {`// app/globals.css
@import "tailwindcss";
@import "./styles/variables.css";
@import "./styles/theme.css";
@import "./styles/motion.css";

// Usage in any React component
import { Button } from './components';

export default function Page() {
  return <Button variant="primary">Launch Design System</Button>;
}`}
              </code>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

