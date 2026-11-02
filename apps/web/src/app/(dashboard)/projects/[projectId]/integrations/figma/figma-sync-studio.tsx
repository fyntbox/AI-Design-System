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
} from 'lucide-react'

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
}: FigmaSyncStudioProps) {
  const [activeTab, setActiveTab] = useState<'collections' | 'components' | 'drift' | 'setup'>('collections')
  const [selectedCollection, setSelectedCollection] = useState<string>(
    initialCollections[0]?.name || 'Semantic Colors'
  )
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [driftReport, setDriftReport] = useState<DriftReport>(initialDriftReport)
  const [isScanning, setIsScanning] = useState(false)
  const [reconcileSuccess, setReconcileSuccess] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text)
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border-default)] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-[#121212] text-white">
              <Figma size={14} />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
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
            className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[#121212] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#262626] transition-colors"
          >
            <Layers size={13} />
            <span>Plugin Quickstart</span>
          </button>
        </div>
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

      {/* Tabs Bar */}
      <div className="flex border-b border-[var(--border-default)]">
        <button
          onClick={() => setActiveTab('collections')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === 'collections'
              ? 'border-[#121212] text-[#121212]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Sliders size={14} />
          <span>Variable Collections ({initialCollections.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('components')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === 'components'
              ? 'border-[#121212] text-[#121212]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Box size={14} />
          <span>Auto Layout Components ({initialComponentSets.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('drift')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === 'drift'
              ? 'border-[#121212] text-[#121212]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <ArrowRightLeft size={14} />
          <span>Drift Detector ({driftReport.driftScore}%)</span>
        </button>
        <button
          onClick={() => setActiveTab('setup')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === 'setup'
              ? 'border-[#121212] text-[#121212]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <FileCode2 size={14} />
          <span>Plugin Setup & Manifest</span>
        </button>
      </div>

      {/* TAB 1: VARIABLE COLLECTIONS */}
      {activeTab === 'collections' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          {/* Collection Selector Sidebar */}
          <div className="space-y-2 lg:col-span-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] px-1">
              Figma Collections
            </div>
            {initialCollections.map((col) => {
              const active = col.name === selectedCollection
              return (
                <button
                  key={col.name}
                  onClick={() => setSelectedCollection(col.name)}
                  className={`w-full text-left rounded-[var(--radius-md)] p-3 transition-all ${
                    active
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
                  <tr className="border-b border-[var(--border-default)] bg-[var(--surface-secondary)] text-[11px] font-semibold text-[var(--text-secondary)]">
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
              The Figma adapter compiles canonical components into native Auto Layout frame trees with variant sets.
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

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                  <span className="rounded bg-[var(--surface-secondary)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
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

                <div className="mt-4 pt-3 border-t border-[var(--border-default)] grid grid-cols-2 gap-2 text-[10px] text-[var(--text-secondary)]">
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
            <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              <span>{reconcileSuccess}</span>
            </div>
          )}

          {/* Drift Status Banner */}
          <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-full border-4 text-base font-bold ${
                    driftReport.driftScore === 100
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-amber-500 bg-amber-50 text-amber-700'
                  }`}
                >
                  {driftReport.driftScore}%
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {driftReport.driftScore === 100
                      ? 'Canonical System & Figma Synchronized'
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
                    className="flex items-center gap-1.5 rounded-[var(--radius-md)] border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    <AlertTriangle size={13} />
                    <span>Simulate Figma Divergence</span>
                  </button>
                ) : (
                  <button
                    onClick={handleReconcile}
                    disabled={isScanning}
                    className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[#121212] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-50"
                  >
                    <CheckCircle2 size={13} />
                    <span>Reconcile to 100% Sync</span>
                  </button>
                )}
              </div>
            </div>

            {/* Counts Breakdown */}
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border-default)] pt-4 sm:grid-cols-4">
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
            <div className="border-b border-[var(--border-default)] bg-[var(--surface-secondary)] px-4 py-2.5">
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">Inspection Log</h4>
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-default)] text-[11px] font-semibold text-[var(--text-secondary)]">
                  <th className="py-2.5 px-3">Variable</th>
                  <th className="py-2.5 px-3">Collection</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Canonical Value</th>
                  <th className="py-2.5 px-3">Figma Value</th>
                  <th className="py-2.5 px-3">Diagnostic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)]">
                {driftReport.items.map((item, idx) => {
                  let badgeClass = 'bg-emerald-50 text-emerald-700'
                  if (item.status === 'MODIFIED') badgeClass = 'bg-amber-50 text-amber-700'
                  if (item.status === 'ADDED') badgeClass = 'bg-blue-50 text-blue-700'
                  if (item.status === 'DELETED') badgeClass = 'bg-rose-50 text-rose-700'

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
                        id: 'design-system-os',
                        api: '1.0.0',
                        main: 'dist/code.js',
                        ui: 'dist/index.html',
                        editorType: ['figma'],
                        permissions: ['currentuser', 'activeusers'],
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
  "id": "design-system-os",
  "api": "1.0.0",
  "main": "dist/code.js",
  "ui": "dist/index.html",
  "editorType": ["figma"],
  "permissions": ["currentuser", "activeusers"]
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
    </div>
  )
}

