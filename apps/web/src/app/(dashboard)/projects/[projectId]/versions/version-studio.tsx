'use client'

import { useState } from 'react'
import {
  History,
  GitCommit,
  GitBranch,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  FileCode2,
  Copy,
  Check,
  Plus,
  Tag,
  ShieldCheck,
  Figma,
  Cpu,
  Layers,
  Clock,
  Sparkles,
} from 'lucide-react'
import type {
  VersionSnapshotRecord,
  VersionDiffReport,
  SyncAuditLog,
} from '@ds-os/design-core'
import { CustomSelect } from '@ds-os/ui'

interface VersionStudioProps {
  projectId: string
  initialVersions: VersionSnapshotRecord[]
  initialDraftDiff: VersionDiffReport
  initialSyncLogs: SyncAuditLog[]
}

export function VersionStudio({
  projectId,
  initialVersions,
  initialDraftDiff,
  initialSyncLogs,
}: VersionStudioProps) {
  const [activeTab, setActiveTab] = useState<'timeline' | 'diff' | 'audit'>('timeline')
  const [versions, setVersions] = useState<VersionSnapshotRecord[]>(initialVersions)
  const [syncLogs, setSyncLogs] = useState<SyncAuditLog[]>(initialSyncLogs)
  const [diffReport, setDiffReport] = useState<VersionDiffReport>(initialDraftDiff)
  const [selectedVersionA, setSelectedVersionA] = useState<string>(
    initialVersions[initialVersions.length - 1]?.version || '1.0.0'
  )
  const [selectedVersionB, setSelectedVersionB] = useState<string>('draft')
  const [isLoadingDiff, setIsLoadingDiff] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false)
  const [isRollbackModalOpen, setIsRollbackModalOpen] = useState(false)
  const [rollbackTarget, setRollbackTarget] = useState<string | null>(null)
  const [publishBump, setPublishBump] = useState<'major' | 'minor' | 'patch'>('minor')
  const [publishNotes, setPublishNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successBanner, setSuccessBanner] = useState<string | null>(null)

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const handleCompare = async (verA: string, verB: string) => {
    setSelectedVersionA(verA)
    setSelectedVersionB(verB)
    setIsLoadingDiff(true)
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/versions/diff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromVersion: verA, toVersion: verB }),
      })
      if (res.ok) {
        const data = await res.json()
        setDiffReport(data.diff)
      }
    } catch (err) {
      console.error('Diff error:', err)
    } finally {
      setIsLoadingDiff(false)
    }
  }

  const handlePublishRelease = async () => {
    setIsSubmitting(true)
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bump: publishBump,
          releaseNotes: publishNotes,
          author: 'Design System Architect',
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setVersions((prev) => [...prev, data.publishedRecord])
        setIsPublishModalOpen(false)
        setSuccessBanner(`Successfully published release v${data.publishedRecord.version}!`)
        setPublishNotes('')

        // Refresh diff against new published release
        handleCompare(data.publishedRecord.version, 'draft')
      }
    } catch (err: any) {
      console.error('Publish error:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleExecuteRollback = async () => {
    if (!rollbackTarget) return
    setIsSubmitting(true)
    try {
      const res = await fetch(
        `/api/v1/projects/${projectId}/versions/${rollbackTarget}/rollback`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ author: 'Dev User' }),
        }
      )

      if (res.ok) {
        setIsRollbackModalOpen(false)
        setSuccessBanner(
          `Draft workspace restored to version v${rollbackTarget}. No previous releases were overwritten.`
        )
        // Refresh diff
        handleCompare(rollbackTarget, 'draft')
      }
    } catch (err: any) {
      console.error('Rollback error:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const latestVersion = versions[versions.length - 1]?.version || '1.0.0'

  return (
    <div className="w-full pb-16 space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Version History & Release Studio
            </h1>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Immutable semver releases, token-level visual diffing, zero-data-loss rollback, and multi-channel sync logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPublishModalOpen(true)}
            className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)] transition-colors cursor-pointer"
          >
            <Plus size={13} />
            <span>Publish Release</span>
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {successBanner && (
        <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-600 dark:text-emerald-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
            <span>{successBanner}</span>
          </div>
          <button
            onClick={() => setSuccessBanner(null)}
            className="text-emerald-600 dark:text-emerald-400 hover:opacity-80 font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Stats Overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Current Release</div>
          <div className="mt-1 flex items-center gap-1.5 text-lg font-bold text-[var(--text-primary)]">
            <Tag size={16} className="text-emerald-600" />
            <span>v{latestVersion}</span>
          </div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">Immutable release record</div>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Working Draft</div>
          <div className="mt-1 flex items-center gap-1.5 text-lg font-bold text-[var(--text-primary)]">
            <GitBranch size={16} className="text-blue-600" />
            <span>Active Draft</span>
          </div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">
            {diffReport.totalChanges} unpublished changes
          </div>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Published Releases</div>
          <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">{versions.length}</div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">Full historical rollback points</div>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Sync Audit Events</div>
          <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">{syncLogs.length}</div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">Figma, MCP, & Platform logs</div>
        </div>
      </div>

      {/* Tabs Bar (Pill Tabs) */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('timeline')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${
            activeTab === 'timeline'
              ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
              : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
          }`}
        >
          <GitCommit size={14} />
          <span>Version Timeline ({versions.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('diff')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${
            activeTab === 'diff'
              ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
              : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
          }`}
        >
          <GitBranch size={14} />
          <span>Visual Diff Engine ({diffReport.totalChanges} changes)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${
            activeTab === 'audit'
              ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
              : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Clock size={14} />
          <span>Sync Audit Trail ({syncLogs.length})</span>
        </button>
      </div>

      {/* TAB 1: VERSION TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="space-y-4">
          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-[var(--border-default)]">
            {/* Draft Node */}
            <div className="relative">
              <span className="absolute -left-6 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-white ring-4 ring-white">
                <GitBranch size={11} />
              </span>
              <div className="rounded-[var(--radius-md)] border border-blue-200 bg-blue-50/30 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-900">
                      Draft Working Copy
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">Currently active</span>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('diff')
                      handleCompare(latestVersion, 'draft')
                    }}
                    className="flex items-center gap-1 text-xs font-semibold text-blue-800 hover:text-blue-950"
                  >
                    <span>View Changes</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  Contains all pending adjustments made in Foundations, Themes, Components, or synced from Figma.
                </p>
              </div>
            </div>

            {/* Published Versions List (Reverse Chronological) */}
            {versions
              .slice()
              .reverse()
              .map((ver, idx) => (
                <div key={ver.id} className="relative">
                  <span className="absolute -left-6 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--action-primary)] text-[var(--action-primary-foreground)] ring-4 ring-[var(--surface-primary)]">
                    <Tag size={10} />
                  </span>
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4 shadow-2xs hover:border-[var(--border-strong)] transition-all">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-[var(--text-primary)]">
                          v{ver.version}
                        </span>
                        {idx === 0 && (
                          <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            Latest Release
                          </span>
                        )}
                        <span className="text-xs text-[var(--text-tertiary)]">
                          {new Date(ver.createdAt).toLocaleDateString()} at{' '}
                          {new Date(ver.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedVersionA(ver.version)
                            setSelectedVersionB('draft')
                            handleCompare(ver.version, 'draft')
                            setActiveTab('diff')
                          }}
                          className="flex items-center gap-1 rounded-[var(--radius-md)] border border-[var(--border-default)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
                        >
                          <GitBranch size={11} />
                          <span>Compare Diff</span>
                        </button>

                        <button
                          onClick={() => {
                            setRollbackTarget(ver.version)
                            setIsRollbackModalOpen(true)
                          }}
                          className="flex items-center gap-1 rounded-[var(--radius-md)] border border-amber-200 bg-amber-50/50 px-2.5 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100"
                        >
                          <RotateCcw size={11} />
                          <span>Rollback</span>
                        </button>
                      </div>
                    </div>

                    <p className="mt-2 text-xs text-[var(--text-secondary)]">{ver.changeSummary}</p>
                    {ver.releaseNotes && (
                      <p className="mt-1 text-[11px] text-[var(--text-tertiary)] italic">
                        &quot;{ver.releaseNotes}&quot;
                      </p>
                    )}

                    <div className="mt-3 pt-3 flex items-center justify-between text-[10px] text-[var(--text-tertiary)]">
                      <span>Published by {ver.createdBy}</span>
                      <span>Snapshot ID: {ver.id}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 2: VISUAL DIFF ENGINE */}
      {activeTab === 'diff' && (
        <div className="space-y-6">
          {/* Comparison Controls */}
          <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 min-w-[140px]">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">Base:</span>
                  <CustomSelect
                    value={selectedVersionA}
                    onChange={(val) => handleCompare(val, selectedVersionB)}
                    options={versions.map((v) => ({ value: v.version, label: `v${v.version}` }))}
                    size="sm"
                  />
                </div>

                <ArrowRight size={14} className="text-[var(--text-tertiary)] shrink-0" />

                <div className="flex items-center gap-2 min-w-[170px]">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">Target:</span>
                  <CustomSelect
                    value={selectedVersionB}
                    onChange={(val) => handleCompare(selectedVersionA, val)}
                    options={[
                      { value: 'draft', label: 'Draft (Working Copy)' },
                      ...versions.map((v) => ({ value: v.version, label: `v${v.version}` })),
                    ]}
                    size="sm"
                  />
                </div>
              </div>

              {/* Severity & Impact Badge */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-secondary)]">Impact Assessment:</span>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-bold ${
                    diffReport.severity === 'MAJOR'
                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                      : diffReport.severity === 'MINOR'
                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                      : diffReport.severity === 'PATCH'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {diffReport.severity} (Bump: {diffReport.suggestedSemverBump.toUpperCase()})
                </span>
              </div>
            </div>

            {/* Counts Breakdown */}
            <div className="mt-4 grid grid-cols-2 gap-3 pt-3 sm:grid-cols-4">
              <div className="text-xs">
                <span className="text-[var(--text-tertiary)]">Total Changes:</span>{' '}
                <strong className="text-[var(--text-primary)]">{diffReport.totalChanges}</strong>
              </div>
              <div className="text-xs text-blue-700">
                <span>+ Added Tokens:</span> <strong>{diffReport.addedCount}</strong>
              </div>
              <div className="text-xs text-amber-700">
                <span>~ Modified Tokens:</span> <strong>{diffReport.modifiedCount}</strong>
              </div>
              <div className="text-xs text-rose-700">
                <span>- Removed Tokens:</span> <strong>{diffReport.removedCount}</strong>
              </div>
            </div>
          </div>

          {/* Diff Table */}
          <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)]">
            <div className="bg-[var(--surface-secondary)] px-4 py-2.5 flex items-center justify-between">
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">Itemized Differences</h4>
              <button
                onClick={() => handleCopy('diff-json', JSON.stringify(diffReport, null, 2))}
                className="flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {copiedKey === 'diff-json' ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                <span>Copy Diff JSON</span>
              </button>
            </div>

            {isLoadingDiff ? (
              <div className="h-48 flex items-center justify-center text-xs text-[var(--text-tertiary)]">
                Computing visual token diff...
              </div>
            ) : diffReport.items.length === 0 ? (
              <div className="h-32 flex items-center justify-center text-xs text-[var(--text-tertiary)]">
                No differences found between v{diffReport.fromVersion} and {diffReport.toVersion}.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    <th className="py-2 px-3">Token Path</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3">Change</th>
                    <th className="py-2 px-3">Base Value ({diffReport.fromVersion})</th>
                    <th className="py-2 px-3">New Value ({diffReport.toVersion})</th>
                    <th className="py-2 px-3">Summary</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-[11px]">
                  {diffReport.items.map((item, idx) => {
                    const isAdded = item.changeType === 'ADDED'
                    const isRemoved = item.changeType === 'REMOVED'
                    const isColor = item.category === 'color'

                    return (
                      <tr key={idx} className="hover:bg-[var(--surface-secondary)]/50 transition-colors">
                        <td className="py-2 px-3 text-[var(--text-primary)] font-semibold">{item.path}</td>
                        <td className="py-2 px-3">
                          <span className="rounded bg-[var(--surface-secondary)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)] font-sans">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              isAdded
                                ? 'bg-blue-100 text-blue-800'
                                : isRemoved
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {item.changeType}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-[var(--text-secondary)]">
                          {isColor && item.oldValue ? (
                            <div className="flex items-center gap-1.5">
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-black/10 shrink-0"
                                style={{ backgroundColor: String(item.oldValue) }}
                              />
                              <span>{String(item.oldValue)}</span>
                            </div>
                          ) : (
                            <span>{String(item.oldValue ?? '-')}</span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-[var(--text-primary)]">
                          {isColor && item.newValue ? (
                            <div className="flex items-center gap-1.5">
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-black/10 shrink-0"
                                style={{ backgroundColor: String(item.newValue) }}
                              />
                              <span className="font-bold">{String(item.newValue)}</span>
                            </div>
                          ) : (
                            <span className="font-bold">{String(item.newValue ?? '-')}</span>
                          )}
                        </td>
                        <td className="py-2 px-3 font-sans text-xs text-[var(--text-secondary)]">
                          {item.description}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: AUDIT TRAIL */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)]">
            <div className="bg-[var(--surface-secondary)] px-4 py-2.5">
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                Multi-Channel Synchronization Audit Log
              </h4>
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Target Channel</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Details</th>
                  <th className="py-2.5 px-3">Actor</th>
                </tr>
              </thead>
              <tbody>
                {syncLogs.map((log) => {
                  let targetBadge = 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] border border-[var(--border-default)]'
                  let TargetIcon = Layers

                  if (log.target === 'FIGMA') {
                    targetBadge = 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
                    TargetIcon = Figma
                  } else if (log.target === 'MCP') {
                    targetBadge = 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                    TargetIcon = Cpu
                  } else if (log.target === 'PLATFORM') {
                    targetBadge = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    TargetIcon = Tag
                  }

                  return (
                    <tr key={log.id} className="hover:bg-[var(--surface-secondary)]/50 transition-colors">
                      <td className="py-2.5 px-3 text-[11px] text-[var(--text-tertiary)] font-mono whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold ${targetBadge}`}>
                          <TargetIcon size={11} />
                          <span>{log.target}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                        {log.action}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)]">{log.details}</td>
                      <td className="py-2.5 px-3 text-[11px] font-medium text-[var(--text-primary)]">
                        {log.user}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PUBLISH RELEASE MODAL */}
      {isPublishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-6 shadow-xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Publish New Version Release</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Creates an immutable version snapshot of the current design system draft.
              </p>
            </div>

            {/* Bump Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--text-primary)] block">Semver Increment</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { type: 'patch', label: 'Patch', desc: 'Bug fixes & tweaks' },
                  { type: 'minor', label: 'Minor', desc: 'New components/tokens' },
                  { type: 'major', label: 'Major', desc: 'Breaking removals' },
                ].map((b) => (
                  <button
                    key={b.type}
                    type="button"
                    onClick={() => setPublishBump(b.type as any)}
                    className={`rounded-[var(--radius-md)] p-2.5 text-left border transition-all ${
                      publishBump === b.type
                        ? 'border-[var(--action-primary)] bg-[var(--surface-secondary)] ring-1 ring-[var(--action-primary)] font-semibold'
                        : 'border-[var(--border-default)] hover:bg-[var(--surface-secondary)]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[var(--text-primary)]">{b.label}</div>
                    <div className="text-[10px] text-[var(--text-tertiary)]">{b.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Release Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text-primary)] block">Release Notes</label>
              <textarea
                value={publishNotes}
                onChange={(e) => setPublishNotes(e.target.value)}
                placeholder="Describe key design token changes and component updates..."
                rows={3}
                className="w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-2.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--action-primary)]"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsPublishModalOpen(false)}
                className="rounded-[var(--radius-md)] border border-[var(--border-default)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePublishRelease}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-4 py-1.5 text-xs font-semibold text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Publishing...' : 'Confirm Release'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ROLLBACK MODAL */}
      {isRollbackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-800 shrink-0">
                <AlertTriangle size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Rollback Draft to v{rollbackTarget}?
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  This will restore your current working draft specification to the exact state of release v{rollbackTarget}.
                  Your previous releases are immutable and will remain preserved in history.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setIsRollbackModalOpen(false)}
                className="rounded-[var(--radius-md)] border border-[var(--border-default)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteRollback}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
              >
                <RotateCcw size={12} />
                <span>{isSubmitting ? 'Restoring...' : 'Confirm Rollback'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

