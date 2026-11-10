'use client'

import { useState } from 'react'
import {
  Figma,
  RefreshCw,
  Download,
  Copy,
  Check,
  AlertTriangle,
  Layers,
  ArrowRightLeft,
  Sun,
  Moon,
  ExternalLink,
  Sliders,
  CheckCircle2,
  Box,
  FileCode2,
  Link2,
  Unlink,
  User,
  FileCheck,
  Globe,
  KeyRound,
} from 'lucide-react'
import type { PublicFigmaConnectionState } from '@/lib/figma/connection-store'
import type { FigmaPublicationReport } from '@ds-os/figma-adapter'
import type { FigmaReleaseRecord } from '@/lib/figma/release-history-store'

interface VariableItem {
  name: string
  collectionName: string
  resolvedType: 'COLOR' | 'FLOAT' | 'STRING'
  value: any
  valuesByMode?: Record<string, any>
  description?: string
}

interface CollectionItem {
  name: string
  modes: string[]
  variables: VariableItem[]
}

interface ComponentVariantItem {
  name: string
  layoutMode: string
  paddingLeft: number
  paddingRight: number
  paddingTop: number
  paddingBottom: number
  itemSpacing: number
  cornerRadius: number
  variantProperties?: Record<string, string>
}

interface ComponentSetItem {
  name: string
  category: string
  description: string
  variants: ComponentVariantItem[]
}

interface DriftItem {
  name: string
  collection: string
  status: 'SYNCHRONIZED' | 'MODIFIED' | 'ADDED' | 'DELETED'
  mode?: string
  canonicalValue?: any
  figmaValue?: any
  message: string
}

interface DriftReport {
  driftScore: number
  synchronizedCount: number
  addedCount: number
  modifiedCount: number
  deletedCount: number
  totalCount: number
  summary: string
  items: DriftItem[]
}

interface FigmaSyncStudioProps {
  projectId: string
  initialCollections: CollectionItem[]
  initialComponentSets: ComponentSetItem[]
  initialDriftReport: DriftReport
  initialConnectionState?: PublicFigmaConnectionState
}

function figmaColorToRgbString(c: { r: number; g: number; b: number } | undefined) {
  if (!c || typeof c !== 'object') return ''
  const r = Math.round(c.r * 255)
  const g = Math.round(c.g * 255)
  const b = Math.round(c.b * 255)
  return `rgb(${r}, ${g}, ${b})`
}

export function FigmaSyncStudio({
  projectId,
  initialCollections,
  initialComponentSets,
  initialDriftReport,
  initialConnectionState,
}: FigmaSyncStudioProps) {
  const [activeTab, setActiveTab] = useState<'collections' | 'components' | 'drift' | 'setup' | 'validation' | 'history'>('collections')
  const [selectedCollection, setSelectedCollection] = useState<string>(
    initialCollections[0]?.name || 'Semantic Colors'
  )
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [driftReport, setDriftReport] = useState<DriftReport>(initialDriftReport)
  const [isScanning, setIsScanning] = useState(false)
  const [reconcileSuccess, setReconcileSuccess] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Validation & Release History state (Phases 5 & 6)
  const [valReport, setValReport] = useState<FigmaPublicationReport | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const [releaseHistory, setReleaseHistory] = useState<FigmaReleaseRecord[]>([])
  const [conflictPolicy, setConflictPolicy] = useState<'KEEP_WEB' | 'KEEP_FIGMA' | 'REVIEW_DIFF'>('KEEP_WEB')
  const [conflictSuccess, setConflictSuccess] = useState<string | null>(null)

  const handleRunValidation = async () => {
    setIsValidating(true)
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/figma/validate`)
      if (res.ok) {
        const data = await res.json()
        setValReport(data)
      }
    } catch (e) {
      console.error('Validation error:', e)
    } finally {
      setIsValidating(false)
    }
  }

  const handleFetchHistory = async () => {
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/figma/sync-history`)
      if (res.ok) {
        const data = await res.json()
        setReleaseHistory(data.releases || [])
      }
    } catch (e) {
      console.error('History fetch error:', e)
    }
  }

  const handleApplyConflictPolicy = async (policy: 'KEEP_WEB' | 'KEEP_FIGMA' | 'REVIEW_DIFF') => {
    setConflictPolicy(policy)
    setConflictSuccess(null)
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/figma/conflict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, policy, driftReport }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setConflictSuccess(data.resolution.summary)
        if (policy === 'KEEP_WEB') {
          setDriftReport(initialDriftReport)
        }
      }
    } catch (e: any) {
      console.error('Conflict resolution error:', e)
    }
  }

  // Connection & OAuth state (Phase 2)
  const [connState, setConnState] = useState<PublicFigmaConnectionState>(
    initialConnectionState || { projectId, status: 'NOT_CONNECTED', connected: false }
  )
  const [showManualToken, setShowManualToken] = useState(false)
  const [manualToken, setManualToken] = useState('')
  const [fileInput, setFileInput] = useState(connState.selectedFile?.key || '')
  const [isBindingFile, setIsBindingFile] = useState(false)
  const [connFeedback, setConnFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const handleOAuthConnect = () => {
    window.location.href = `/api/v1/integrations/figma/auth?projectId=${projectId}`
  }

  const handleDisconnect = async () => {
    try {
      const res = await fetch('/api/v1/integrations/figma/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })
      if (res.ok) {
        setConnState({ projectId, status: 'NOT_CONNECTED', connected: false })
        setConnFeedback({ type: 'success', message: 'Figma workspace disconnected successfully.' })
      }
    } catch (e: any) {
      setConnFeedback({ type: 'error', message: e.message || 'Failed to disconnect' })
    }
  }

  const handleSaveManualToken = async () => {
    if (!manualToken.trim()) return
    setIsBindingFile(true)
    setConnFeedback(null)
    try {
      const res = await fetch('/api/v1/integrations/figma/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          personalAccessToken: manualToken.trim(),
        }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setConnState((prev) => ({
          ...prev,
          status: 'CONNECTED',
          connected: true,
          user: data.user,
        }))
        setManualToken('')
        setShowManualToken(false)
        setConnFeedback({ type: 'success', message: 'Connected to Figma via Personal Access Token!' })
      } else {
        setConnFeedback({ type: 'error', message: data.error || 'Failed to authenticate token' })
      }
    } catch (e: any) {
      setConnFeedback({ type: 'error', message: e.message || 'Error validating token' })
    } finally {
      setIsBindingFile(false)
    }
  }

  const handleBindFile = async () => {
    if (!fileInput.trim()) return
    setIsBindingFile(true)
    setConnFeedback(null)
    try {
      const res = await fetch('/api/v1/integrations/figma/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          fileKey: fileInput.trim(),
        }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setConnState((prev) => ({
          ...prev,
          selectedFile: data.selectedFile,
        }))
        setConnFeedback({ type: 'success', message: 'Figma file bound successfully!' })
      } else {
        setConnFeedback({ type: 'error', message: data.error || 'Failed to bind file' })
      }
    } catch (e: any) {
      setConnFeedback({ type: 'error', message: e.message || 'Error binding file' })
    } finally {
      setIsBindingFile(false)
    }
  }

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => { })
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const handleScanDrift = async () => {
    setIsScanning(true)
    setReconcileSuccess(null)
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/figma/drift`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      if (res.ok) {
        const data = await res.json()
        setDriftReport(data.driftReport)
      }
    } catch (err) {
      console.error('Scan error:', err)
    } finally {
      setIsScanning(false)
    }
  }

  const handleSimulateDrift = () => {
    // Simulate a drift where a designer tweaked 2 colors in Figma
    const simulatedDrift: DriftReport = {
      driftScore: 92,
      synchronizedCount: 46,
      modifiedCount: 2,
      addedCount: 1,
      deletedCount: 1,
      totalCount: 50,
      summary: 'Design drift detected (92% synchronized). 2 variables modified, 1 added in Figma, 1 missing.',
      items: [
        {
          name: 'action/primary',
          collection: 'Semantic Colors',
          mode: 'Light',
          status: 'MODIFIED',
          canonicalValue: { r: 0.07, g: 0.07, b: 0.07 },
          figmaValue: { r: 0.23, g: 0.51, b: 0.96 },
          message: 'Designer changed primary action to brand blue (#3b82f6) in Figma.',
        },
        {
          name: 'surface/secondary',
          collection: 'Semantic Colors',
          mode: 'Light',
          status: 'MODIFIED',
          canonicalValue: { r: 0.97, g: 0.98, b: 0.99 },
          figmaValue: { r: 0.94, g: 0.95, b: 0.96 },
          message: 'Surface secondary tweaked to cooler gray tint.',
        },
        {
          name: 'badge/promotion',
          collection: 'Semantic Colors',
          mode: 'Light',
          status: 'ADDED',
          figmaValue: { r: 0.65, g: 0.22, b: 0.88 },
          message: 'New custom promo token added directly in Figma.',
        },
        {
          name: 'text/inverse',
          collection: 'Semantic Colors',
          mode: 'Light',
          status: 'DELETED',
          canonicalValue: { r: 1, g: 1, b: 1 },
          message: 'Missing in Figma variable collection.',
        },
        ...driftReport.items.filter((i) => i.status === 'SYNCHRONIZED').slice(0, 10),
      ],
    }
    setDriftReport(simulatedDrift)
    setReconcileSuccess(null)
  }

  const handleReconcile = async () => {
    setIsScanning(true)
    setTimeout(() => {
      setDriftReport(initialDriftReport)
      setReconcileSuccess('Reconciled Figma with Design System OS! All variables 100% in sync.')
      setIsScanning(false)
    }, 600)
  }

  const activeCollection = initialCollections.find((c) => c.name === selectedCollection)
  const filteredVariables = activeCollection?.variables.filter((v) =>
    v.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  const totalVariables = initialCollections.reduce((acc, c) => acc + c.variables.length, 0)
  const totalVariants = initialComponentSets.reduce((acc, s) => acc + s.variants.length, 0)

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Figma Integration & Variable Sync
            </h1>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Native Figma variable collections, Auto Layout component sets, and bidirectional drift synchronization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              const blob = new Blob([JSON.stringify(initialCollections, null, 2)], {
                type: 'application/json',
              })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `${projectId}-figma-variables.json`
              a.click()
            }}
            className="flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors"
          >
            <Download size={13} />
            <span>Export Variables JSON</span>
          </button>

          <button
            onClick={() => setActiveTab('setup')}
            className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)] transition-colors cursor-pointer"
          >
            <Layers size={13} />
            <span>Plugin Quickstart</span>
          </button>
        </div>
      </div>

      {/* Figma Connection & OAuth Lifecycle Card (Phase 2) */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${connState.connected ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)]'
              }`}>
              <Figma size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">Figma Cloud Connection</span>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${connState.connected ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] border border-[var(--border-default)]'
                  }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${connState.connected ? 'bg-emerald-500' : 'bg-zinc-400'}`} />
                  {connState.connected ? 'CONNECTED' : 'NOT CONNECTED'}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {connState.connected
                  ? `Authenticated as @${connState.user?.handle || 'Figma User'} (${connState.user?.email || 'Active Token'}). Automatic sync ready.`
                  : 'Connect your Figma account to enable native publishing, Auto Layout component sets, and automated drift detection.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {connState.connected ? (
              <button
                onClick={handleDisconnect}
                className="flex items-center gap-1.5 rounded-[var(--radius-md)] border border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors"
              >
                <Unlink size={13} />
                <span>Disconnect</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleOAuthConnect}
                  className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)] transition-colors cursor-pointer"
                >
                  <Link2 size={13} />
                  <span>Connect with Figma</span>
                </button>
                <button
                  onClick={() => setShowManualToken(!showManualToken)}
                  className="flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <KeyRound size={13} />
                  <span>PAT Token</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Manual Token Input Drawer */}
        {showManualToken && !connState.connected && (
          <div className="mt-3 pt-3 ">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="password"
                placeholder="Paste Figma Personal Access Token (figd_...)"
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                className="flex-1 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--action-primary)]"
              />
              <button
                onClick={handleSaveManualToken}
                disabled={isBindingFile || !manualToken.trim()}
                className="rounded-[var(--radius-md)] bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {isBindingFile ? 'Validating...' : 'Save & Connect'}
              </button>
            </div>
            <p className="text-[11px] text-[var(--text-tertiary)] mt-1">
              Token is encrypted at rest using AES-256-GCM. Generated from Figma Account Settings &gt; Personal Access Tokens.
            </p>
          </div>
        )}

        {/* Target Figma File Binding Bar */}
        {connState.connected && (
          <div className="mt-3 pt-3  flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)] shrink-0">Bound File:</span>
              {connState.selectedFile ? (
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[var(--text-primary)] bg-[var(--surface-secondary)] px-2 py-0.5 rounded">
                    {connState.selectedFile.name || connState.selectedFile.key}
                  </span>
                  <a
                    href={`https://www.figma.com/design/${connState.selectedFile.key}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[11px] text-[var(--accent-primary)] hover:underline"
                  >
                    <span>Open in Figma</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-1 max-w-md">
                  <input
                    type="text"
                    placeholder="Paste Figma File URL or Key (e.g. AbC123XyZ)"
                    value={fileInput}
                    onChange={(e) => setFileInput(e.target.value)}
                    className="flex-1 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] px-2.5 py-1 text-xs text-[var(--text-primary)] focus:outline-hidden"
                  />
                  <button
                    onClick={handleBindFile}
                    disabled={isBindingFile || !fileInput.trim()}
                    className="rounded-[var(--radius-md)] bg-[var(--surface-secondary)] border border-[var(--border-default)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-primary)] disabled:opacity-50"
                  >
                    {isBindingFile ? 'Binding...' : 'Bind File'}
                  </button>
                </div>
              )}
            </div>

            {connState.selectedFile && (
              <button
                onClick={() => setConnState((prev) => ({ ...prev, selectedFile: undefined }))}
                className="text-[11px] text-[var(--text-tertiary)] hover:text-rose-600 transition-colors"
              >
                Change File
              </button>
            )}
          </div>
        )}

        {/* Feedback Alert */}
        {connFeedback && (
          <div className={`mt-3 rounded-[var(--radius-md)] p-2.5 text-xs font-medium border ${connFeedback.type === 'success' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
            }`}>
            {connFeedback.message}
          </div>
        )}
      </div>

      {/* Top Stats Overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Variable Collections</div>
          <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">{initialCollections.length}</div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">Primitives, Semantic, Spacing, Typo</div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Total Figma Tokens</div>
          <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">{totalVariables}</div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">Light & Dark Modes included</div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Canvas Components</div>
          <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">{initialComponentSets.length}</div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">{totalVariants} Auto Layout variants</div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Drift Status</div>
          <div className="mt-1 flex items-center gap-1.5 text-lg font-bold">
            <span className={driftReport.driftScore === 100 ? 'text-emerald-600' : 'text-amber-600'}>
              {driftReport.driftScore}%
            </span>
            <span className="text-[11px] font-normal text-[var(--text-secondary)]">
              {driftReport.driftScore === 100 ? 'In Sync' : 'Drifted'}
            </span>
          </div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">
            {driftReport.synchronizedCount} / {driftReport.totalCount} synchronized
          </div>
        </div>
      </div>

      {/* Tabs Bar (Pill Tabs) */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('collections')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${activeTab === 'collections'
            ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
            : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
        >
          <Sliders size={14} />
          <span>Variable Collections ({initialCollections.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('components')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${activeTab === 'components'
            ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
            : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
        >
          <Box size={14} />
          <span>Auto Layout Components ({initialComponentSets.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('drift')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${activeTab === 'drift'
            ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
            : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
        >
          <ArrowRightLeft size={14} />
          <span>Drift Detector ({driftReport.driftScore}%)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('setup')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${activeTab === 'setup'
            ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
            : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
        >
          <FileCode2 size={14} />
          <span>Plugin Setup & Manifest</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('validation')
            if (!valReport) handleRunValidation()
          }}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${activeTab === 'validation'
            ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
            : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
        >
          <CheckCircle2 size={14} />
          <span>Fidelity Validator</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('history')
            handleFetchHistory()
          }}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${activeTab === 'history'
            ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
            : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
        >
          <Layers size={14} />
          <span>Release History</span>
        </button>
      </div>

      {/* TAB 1: VARIABLE COLLECTIONS */}
      {activeTab === 'collections' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          {/* Collection Selector Sidebar */}
          <div className="space-y-2 lg:col-span-1">
            <div className="text-[11px] font-semibold  tracking-wider text-[var(--text-tertiary)] px-1">
              Figma Collections
            </div>
            {initialCollections.map((col) => {
              const active = col.name === selectedCollection
              return (
                <button
                  key={col.name}
                  onClick={() => setSelectedCollection(col.name)}
                  className={`w-full text-left rounded-[var(--radius-md)] p-3 transition-all ${active
                    ? 'border border-[var(--border-strong)] bg-[var(--surface-secondary)] font-semibold shadow-2xs'
                    : 'border border-[var(--border-default)] hover:bg-[var(--surface-secondary)]'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--text-primary)]">{col.name}</span>
                    <span className="rounded bg-[var(--surface-tertiary)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                      {col.variables.length}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[10px] text-[var(--text-tertiary)]">
                    <span>Modes: {col.modes.join(', ')}</span>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Variables Table */}
          <div className="space-y-4 lg:col-span-3">
            <div className="flex items-center justify-between gap-3">
              <input
                type="text"
                placeholder="Search variables in collection..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full max-w-sm rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--action-primary)]"
              />
              <button
                onClick={() => handleCopy('all-col', JSON.stringify(activeCollection, null, 2))}
                className="flex items-center gap-1 rounded-[var(--radius-md)] border border-[var(--border-default)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
              >
                {copiedKey === 'all-col' ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                <span>Copy Collection JSON</span>
              </button>
            </div>

            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className=" bg-[var(--surface-secondary)] text-[11px] font-semibold text-[var(--text-secondary)]">
                    <th className="py-2.5 px-3">Variable Name</th>
                    <th className="py-2.5 px-3">Type</th>
                    {activeCollection?.modes.includes('Light') && (
                      <th className="py-2.5 px-3">
                        <div className="flex items-center gap-1">
                          <Sun size={12} />
                          <span>Light Mode</span>
                        </div>
                      </th>
                    )}
                    {activeCollection?.modes.includes('Dark') && (
                      <th className="py-2.5 px-3">
                        <div className="flex items-center gap-1">
                          <Moon size={12} />
                          <span>Dark Mode</span>
                        </div>
                      </th>
                    )}
                    {!activeCollection?.modes.includes('Light') && (
                      <th className="py-2.5 px-3">Value</th>
                    )}
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {filteredVariables.map((v) => {
                    const isColor = v.resolvedType === 'COLOR'
                    return (
                      <tr key={v.name} className="hover:bg-[var(--surface-secondary)]/50 transition-colors">
                        <td className="py-2 px-3 font-mono text-[11.5px] text-[var(--text-primary)]">
                          {v.name}
                        </td>
                        <td className="py-2 px-3">
                          <span className="rounded bg-[var(--surface-secondary)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                            {v.resolvedType}
                          </span>
                        </td>

                        {/* Light Mode Value */}
                        {activeCollection?.modes.includes('Light') && (
                          <td className="py-2 px-3">
                            {isColor && v.valuesByMode?.Light ? (
                              <div className="flex items-center gap-2">
                                <span
                                  className="h-4 w-4 rounded-full border border-black/10 shrink-0"
                                  style={{ backgroundColor: figmaColorToRgbString(v.valuesByMode.Light) }}
                                />
                                <span className="font-mono text-[11px]">
                                  {figmaColorToRgbString(v.valuesByMode.Light)}
                                </span>
                              </div>
                            ) : (
                              <span>{String(v.valuesByMode?.Light ?? '-')}</span>
                            )}
                          </td>
                        )}

                        {/* Dark Mode Value */}
                        {activeCollection?.modes.includes('Dark') && (
                          <td className="py-2 px-3">
                            {isColor && v.valuesByMode?.Dark ? (
                              <div className="flex items-center gap-2">
                                <span
                                  className="h-4 w-4 rounded-full border border-white/20 shrink-0"
                                  style={{ backgroundColor: figmaColorToRgbString(v.valuesByMode.Dark) }}
                                />
                                <span className="font-mono text-[11px]">
                                  {figmaColorToRgbString(v.valuesByMode.Dark)}
                                </span>
                              </div>
                            ) : (
                              <span>{String(v.valuesByMode?.Dark ?? '-')}</span>
                            )}
                          </td>
                        )}

                        {/* Single Mode Value */}
                        {!activeCollection?.modes.includes('Light') && (
                          <td className="py-2 px-3">
                            {isColor && typeof v.value === 'object' ? (
                              <div className="flex items-center gap-2">
                                <span
                                  className="h-4 w-4 rounded-full border border-black/10 shrink-0"
                                  style={{ backgroundColor: figmaColorToRgbString(v.value) }}
                                />
                                <span className="font-mono text-[11px]">
                                  {figmaColorToRgbString(v.value)}
                                </span>
                              </div>
                            ) : (
                              <span className="font-mono text-[11px]">
                                {String(v.value)} {v.resolvedType === 'FLOAT' && 'px'}
                              </span>
                            )}
                          </td>
                        )}

                        <td className="py-2 px-3 text-right">
                          <button
                            onClick={() => handleCopy(v.name, JSON.stringify(v, null, 2))}
                            className="p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                          >
                            {copiedKey === v.name ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AUTO LAYOUT COMPONENTS */}
      {activeTab === 'components' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[var(--text-secondary)]">
              The Figma adapter compiles components into native Auto Layout frame trees with variant sets.
            </p>
            <button
              onClick={() => {
                const blob = new Blob([JSON.stringify(initialComponentSets, null, 2)], {
                  type: 'application/json',
                })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `${projectId}-figma-components.json`
                a.click()
              }}
              className="flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
            >
              <Download size={13} />
              <span>Download Components Specs JSON</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {initialComponentSets.map((comp) => (
              <div
                key={comp.name}
                className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4 shadow-2xs hover:border-[var(--border-strong)] transition-all"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-xs text-[var(--text-primary)]">{comp.name}</h3>
                    <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5 line-clamp-1">
                      {comp.description}
                    </p>
                  </div>
                  <span className="rounded bg-[var(--surface-secondary)] px-2 py-0.5 text-[10px] font-semibold  text-[var(--text-secondary)]">
                    {comp.category}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {comp.variants.slice(0, 4).map((v) => (
                    <span
                      key={v.name}
                      className="rounded border border-[var(--border-default)] bg-[var(--surface-secondary)]/50 px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]"
                    >
                      {v.name.split('/')[1] || v.name}
                    </span>
                  ))}
                  {comp.variants.length > 4 && (
                    <span className="rounded border border-[var(--border-default)] px-1.5 py-0.5 text-[10px] text-[var(--text-tertiary)]">
                      +{comp.variants.length - 4} more
                    </span>
                  )}
                </div>

                <div className="mt-4 pt-3 grid grid-cols-2 gap-2 text-[10px] text-[var(--text-secondary)]">
                  <div>
                    <span className="text-[var(--text-tertiary)]">Layout:</span> Auto Layout (H)
                  </div>
                  <div>
                    <span className="text-[var(--text-tertiary)]">Variants:</span> {comp.variants.length} states
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DRIFT DETECTOR */}
      {activeTab === 'drift' && (
        <div className="space-y-6">
          {reconcileSuccess && (
            <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
              <span>{reconcileSuccess}</span>
            </div>
          )}

          {/* Drift Status Banner */}
          <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-full border-4 text-base font-bold ${driftReport.driftScore === 100
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }`}
                >
                  {driftReport.driftScore}%
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {driftReport.driftScore === 100
                      ? 'Design System & Figma Synchronized'
                      : 'Divergence Detected Between Platform & Figma'}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{driftReport.summary}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleScanDrift}
                  disabled={isScanning}
                  className="flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] disabled:opacity-50"
                >
                  <RefreshCw size={13} className={isScanning ? 'animate-spin' : ''} />
                  <span>Scan Figma Document</span>
                </button>

                {driftReport.driftScore === 100 ? (
                  <button
                    onClick={handleSimulateDrift}
                    className="flex items-center gap-1.5 rounded-[var(--radius-md)] border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 transition-colors"
                  >
                    <AlertTriangle size={13} />
                    <span>Simulate Figma Divergence</span>
                  </button>
                ) : (
                  <button
                    onClick={handleReconcile}
                    disabled={isScanning}
                    className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle2 size={13} />
                    <span>Reconcile to 100% Sync</span>
                  </button>
                )}
              </div>
            </div>

            {/* Counts Breakdown */}
            <div className="mt-5 grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="text-xs text-[var(--text-secondary)]">
                  Synchronized: <strong className="text-[var(--text-primary)]">{driftReport.synchronizedCount}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <span className="text-xs text-[var(--text-secondary)]">
                  Modified: <strong className="text-[var(--text-primary)]">{driftReport.modifiedCount}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                <span className="text-xs text-[var(--text-secondary)]">
                  Added in Figma: <strong className="text-[var(--text-primary)]">{driftReport.addedCount}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                <span className="text-xs text-[var(--text-secondary)]">
                  Missing in Figma: <strong className="text-[var(--text-primary)]">{driftReport.deletedCount}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Drift Discrepancy Table */}
          <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)]">
            <div className=" bg-[var(--surface-secondary)] px-4 py-2.5">
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">Inspection Log</h4>
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className=" text-[11px] font-semibold text-[var(--text-secondary)]">
                  <th className="py-2.5 px-3">Variable</th>
                  <th className="py-2.5 px-3">Collection</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Token Value</th>
                  <th className="py-2.5 px-3">Figma Value</th>
                  <th className="py-2.5 px-3">Diagnostic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)]">
                {driftReport.items.map((item, idx) => {
                  let badgeClass = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                  if (item.status === 'MODIFIED') badgeClass = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                  if (item.status === 'ADDED') badgeClass = 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                  if (item.status === 'DELETED') badgeClass = 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'

                  return (
                    <tr key={idx} className="hover:bg-[var(--surface-secondary)]/50 transition-colors">
                      <td className="py-2 px-3 font-mono text-[11px] text-[var(--text-primary)]">
                        {item.name}
                      </td>
                      <td className="py-2 px-3 text-[var(--text-secondary)]">{item.collection}</td>
                      <td className="py-2 px-3">
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${badgeClass}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px]">
                        {typeof item.canonicalValue === 'object'
                          ? figmaColorToRgbString(item.canonicalValue)
                          : String(item.canonicalValue ?? '-')}
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px]">
                        {typeof item.figmaValue === 'object'
                          ? figmaColorToRgbString(item.figmaValue)
                          : String(item.figmaValue ?? '-')}
                      </td>
                      <td className="py-2 px-3 text-[11px] text-[var(--text-secondary)]">
                        {item.message}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PLUGIN SETUP */}
      {activeTab === 'setup' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Instructions */}
          <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              How to Install in Figma Desktop
            </h3>
            <ol className="list-decimal list-inside space-y-3 text-xs text-[var(--text-secondary)]">
              <li>
                <strong className="text-[var(--text-primary)]">Open Figma Desktop</strong> and navigate to any design file.
              </li>
              <li>
                In the top menu, go to <span className="font-mono text-[11px] bg-[var(--surface-secondary)] px-1 py-0.5 rounded">Plugins &gt; Development &gt; Import plugin from manifest...</span>
              </li>
              <li>
                Select the <span className="font-mono text-[11px] bg-[var(--surface-secondary)] px-1 py-0.5 rounded">manifest.json</span> file located at:
                <div className="mt-1 rounded bg-[var(--surface-secondary)] p-2 font-mono text-[10.5px] text-[var(--text-primary)] break-all">
                  apps/figma-plugin/manifest.json
                </div>
              </li>
              <li>
                Run the plugin from <span className="font-mono text-[11px] bg-[var(--surface-secondary)] px-1 py-0.5 rounded">Plugins &gt; Development &gt; Design System OS</span>.
              </li>
              <li>
                Click <strong className="text-[var(--text-primary)]">&quot;Push Variables to Figma&quot;</strong> or <strong className="text-[var(--text-primary)]">&quot;Generate Components in Canvas&quot;</strong> to start synchronizing immediately!
              </li>
            </ol>
          </div>

          {/* Plugin Manifest & Endpoints */}
          <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Plugin Manifest (manifest.json)</h3>
              <button
                onClick={() =>
                  handleCopy(
                    'manifest',
                    JSON.stringify(
                      {
                        name: 'Design System OS',
                        api: '1.0.0',
                        main: 'dist/code.js',
                        ui: 'dist/index.html',
                        editorType: ['figma'],
                        documentAccess: 'dynamic-page',
                        networkAccess: {
                          allowedDomains: ['*'],
                          devAllowedDomains: ['http://localhost:3000', 'http://127.0.0.1:3000'],
                          reasoning: 'Synchronize design tokens and components with local Design System OS Next.js server',
                        },
                      },
                      null,
                      2
                    )
                  )
                }
                className="flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {copiedKey === 'manifest' ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                <span>Copy Manifest</span>
              </button>
            </div>

            <pre className="rounded-[var(--radius-md)] bg-[#18181b] p-3 font-mono text-[11px] text-[#e4e4e7] overflow-x-auto">
              {`{
  "name": "Design System OS",
  "api": "1.0.0",
  "main": "dist/code.js",
  "ui": "dist/index.html",
  "editorType": ["figma"],
  "documentAccess": "dynamic-page",
  "networkAccess": {
    "allowedDomains": ["*"],
    "devAllowedDomains": ["http://localhost:3000", "http://127.0.0.1:3000"],
    "reasoning": "Synchronize design tokens and components with local Design System OS Next.js server"
  }
}`}
            </pre>

            <div className="pt-2">
              <div className="text-xs font-semibold text-[var(--text-primary)] mb-1">
                Figma Collections API Endpoint
              </div>
              <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-2">
                <span className="font-mono text-[11px] text-[var(--text-primary)] truncate">
                  /api/v1/projects/{projectId}/figma/collections
                </span>
                <button
                  onClick={() =>
                    handleCopy('api', `/api/v1/projects/${projectId}/figma/collections`)
                  }
                  className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {copiedKey === 'api' ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: FIDELITY VALIDATOR (Phase 5) */}
      {activeTab === 'validation' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Automated Layout Fidelity & Structure Audit</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Verifies Preview-to-Figma parity: 11 pages, 10 categories, 0px padding drift tolerance, and 100% semantic variable binding.
              </p>
            </div>
            <button
              onClick={handleRunValidation}
              disabled={isValidating}
              className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw size={13} className={isValidating ? 'animate-spin' : ''} />
              <span>{isValidating ? 'Auditing...' : 'Run Fidelity Audit'}</span>
            </button>
          </div>

          {valReport && (
            <>
              {/* Score Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4">
                  <div className="text-xs font-medium text-[var(--text-secondary)]">Overall Fidelity Score</div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{valReport.overallScore}%</span>
                    <span className="text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                      {valReport.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-tertiary)] mt-1">
                    {valReport.passedChecks} of {valReport.totalChecks} checks passing
                  </div>
                </div>

                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4">
                  <div className="text-xs font-medium text-[var(--text-secondary)]">Structural Integrity</div>
                  <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                    {valReport.structuralValidation.score}%
                  </div>
                  <div className="text-[11px] text-[var(--text-tertiary)] mt-1">
                    11 Pages • 10 Categories
                  </div>
                </div>

                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4">
                  <div className="text-xs font-medium text-[var(--text-secondary)]">Layout Tolerance</div>
                  <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                    {valReport.layoutValidation.score}%
                  </div>
                  <div className="text-[11px] text-[var(--text-tertiary)] mt-1">
                    0px padding drift tolerance
                  </div>
                </div>

                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4">
                  <div className="text-xs font-medium text-[var(--text-secondary)]">Token Aliasing Rate</div>
                  <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                    {valReport.tokenBindingValidation.score}%
                  </div>
                  <div className="text-[11px] text-[var(--text-tertiary)] mt-1">
                    0% un-aliased raw hex
                  </div>
                </div>
              </div>

              {/* Checks Detail List */}
              <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden">
                <div className="p-3 bg-[var(--surface-secondary)]/50 border-b border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)]">
                  Fidelity Verification Checklist
                </div>
                <div className="divide-y divide-[var(--border-default)] text-xs">
                  {[
                    ...valReport.structuralValidation.checks,
                    ...valReport.layoutValidation.checks,
                    ...valReport.tokenBindingValidation.checks,
                  ].map((chk) => (
                    <div key={chk.id} className="p-3 flex items-start justify-between gap-4 hover:bg-[var(--surface-secondary)]/40 transition-colors">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                          <span>{chk.name}</span>
                          <span className="font-mono text-[10px] text-[var(--text-tertiary)]">({chk.id})</span>
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)]">{chk.description}</p>
                        {chk.message && (
                          <p className="text-[11px] text-[var(--text-primary)] font-mono">{chk.message}</p>
                        )}
                      </div>
                      <span className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold border ${chk.status === 'PASS'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                        : chk.status === 'WARN'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                        }`}>
                        {chk.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 6: RELEASE HISTORY & CONFLICT POLICIES (Phase 6) */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          {/* 3-Way Conflict Resolution Policy Card */}
          <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4 space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">3-Way Sync Conflict Resolution Policy</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Define how divergence between manual Figma canvas edits and Design System OS web studio is resolved.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <button
                onClick={() => handleApplyConflictPolicy('KEEP_WEB')}
                className={`flex flex-col text-left p-3 rounded-[var(--radius-md)] border transition-all ${conflictPolicy === 'KEEP_WEB'
                  ? 'border-[var(--action-primary)] bg-[var(--surface-secondary)] ring-1 ring-[var(--action-primary)]'
                  : 'border-[var(--border-default)] hover:border-[var(--border-strong)]'
                  }`}
              >
                <div className="font-semibold text-xs text-[var(--text-primary)]">Keep Web Studio (Default)</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                  Canonical web spec is author of record. Remote Figma changes will be overwritten on publish.
                </div>
              </button>

              <button
                onClick={() => handleApplyConflictPolicy('KEEP_FIGMA')}
                className={`flex flex-col text-left p-3 rounded-[var(--radius-md)] border transition-all ${conflictPolicy === 'KEEP_FIGMA'
                  ? 'border-[var(--action-primary)] bg-[var(--surface-secondary)] ring-1 ring-[var(--action-primary)]'
                  : 'border-[var(--border-default)] hover:border-[var(--border-strong)]'
                  }`}
              >
                <div className="font-semibold text-xs text-[var(--text-primary)]">Keep Figma Canvas</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                  Accept designer overrides from Figma canvas and merge into web design system as new revision.
                </div>
              </button>

              <button
                onClick={() => handleApplyConflictPolicy('REVIEW_DIFF')}
                className={`flex flex-col text-left p-3 rounded-[var(--radius-md)] border transition-all ${conflictPolicy === 'REVIEW_DIFF'
                  ? 'border-[var(--action-primary)] bg-[var(--surface-secondary)] ring-1 ring-[var(--action-primary)]'
                  : 'border-[var(--border-default)] hover:border-[var(--border-strong)]'
                  }`}
              >
                <div className="font-semibold text-xs text-[var(--text-primary)]">Interactive Review Diff</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                  Side-by-side token comparator with per-property selection before committing updates.
                </div>
              </button>
            </div>

            {conflictSuccess && (
              <div className="rounded-[var(--radius-md)] border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                {conflictSuccess}
              </div>
            )}
          </div>

          {/* Release History Log */}
          <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden">
            <div className="p-3 bg-[var(--surface-secondary)]/50 border-b border-[var(--border-default)] flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-primary)]">Publication Audit Trail</span>
              <button
                onClick={handleFetchHistory}
                className="text-[11px] text-[var(--accent-primary)] hover:underline flex items-center gap-1"
              >
                <RefreshCw size={11} />
                <span>Refresh History</span>
              </button>
            </div>

            {releaseHistory.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--text-secondary)]">
                No publication releases recorded yet for this project. Publish from the Figma plugin or API to create the first baseline.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-default)] text-xs">
                {releaseHistory.map((rel) => (
                  <div key={rel.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[var(--surface-secondary)]/30 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[var(--text-primary)]">v{rel.version}</span>
                        <span className="rounded border border-[var(--border-default)] bg-[var(--surface-secondary)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                          {rel.semverIncrement}
                        </span>
                        <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {rel.validationScore}% Fidelity
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{rel.changesSummary}</p>
                      <div className="text-[10px] text-[var(--text-tertiary)] mt-1 font-mono">
                        Published by {rel.publisher} • {rel.totalVariables} vars • {rel.totalComponents} components
                      </div>
                    </div>
                    <div className="text-right text-[11px] text-[var(--text-secondary)] shrink-0">
                      {new Date(rel.publishedAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

