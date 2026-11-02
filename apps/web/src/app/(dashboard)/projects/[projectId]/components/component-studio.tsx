'use client'

import React, { useState, useMemo } from 'react'
import {
  Component as ComponentIcon,
  Sparkles,
  SlidersHorizontal,
  Code2,
  Copy,
  Check,
  Sun,
  Moon,
  ShieldCheck,
  Search,
  RefreshCw,
  Save,
  Info,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Layers,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  Check as CheckIcon,
  Loader2,
  Lock,
} from 'lucide-react'
import {
  Button,
  Input,
  Textarea,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '@ds-os/ui'
import type { ComponentSpecification, ComponentCategory } from '@ds-os/design-core'

const CATEGORIES: { id: ComponentCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Components' },
  { id: 'actions', label: 'Actions' },
  { id: 'forms', label: 'Forms' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'surfaces', label: 'Surfaces' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'data', label: 'Data Display' },
]

export interface ComponentStudioProps {
  projectId: string
  initialComponents: ComponentSpecification[]
}

export function ComponentStudio({ projectId, initialComponents }: ComponentStudioProps) {
  const [components, setComponents] = useState<ComponentSpecification[]>(initialComponents)
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedComponentName, setSelectedComponentName] = useState<string>(
    initialComponents[0]?.name ?? 'Button'
  )

  // Playground state
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light')
  const [activeVariant, setActiveVariant] = useState<string>('primary')
  const [activeSize, setActiveSize] = useState<string>('md')
  const [activeState, setActiveState] = useState<string>('default')
  const [customLabel, setCustomLabel] = useState<string>('')
  const [hasIcon, setHasIcon] = useState<boolean>(true)
  const [isDisabled, setIsDisabled] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)

  // Inspector tabs: 'anatomy' | 'dimensions' | 'tokens' | 'code' | 'a11y' | 'ai'
  const [inspectorTab, setInspectorTab] = useState<
    'anatomy' | 'dimensions' | 'tokens' | 'code' | 'a11y' | 'ai'
  >('anatomy')
  const [copiedCode, setCopiedCode] = useState(false)

  // Inline dimensions edit state
  const [editDimensions, setEditDimensions] = useState<{
    height: string
    paddingX: string
    paddingY: string
    borderRadius: string
    fontSize: string
  }>({
    height: '36px',
    paddingX: '16px',
    paddingY: '8px',
    borderRadius: '8px',
    fontSize: '14px',
  })
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Regeneration state
  const [regenInstructions, setRegenInstructions] = useState('')
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [regenMessage, setRegenMessage] = useState('')

  // Filtered components
  const filteredComponents = useMemo(() => {
    return components.filter((comp) => {
      const matchCat = selectedCategory === 'all' || comp.category === selectedCategory
      const matchSearch =
        !searchQuery ||
        comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.description?.toLowerCase().includes(searchQuery.toLowerCase())
      return matchCat && matchSearch
    })
  }, [components, selectedCategory, searchQuery])

  // Active component specification
  const currentComponent = useMemo(() => {
    const found = components.find((c) => c.name === selectedComponentName)
    return found || components[0] || initialComponents[0]!
  }, [components, selectedComponentName, initialComponents])

  // Update selected component and sync dimension controls
  const handleSelectComponent = (comp: ComponentSpecification) => {
    setSelectedComponentName(comp.name)
    setActiveVariant(comp.variants[0] || 'default')
    setActiveSize(comp.sizes[1] || comp.sizes[0] || 'md')
    setActiveState(comp.states[0] || 'default')
    setCustomLabel('')
    setIsDisabled(false)
    setIsLoading(false)

    // Sync dimensions
    const curDim = comp.dimensions?.['md'] || comp.dimensions?.[comp.sizes[0] || ''] || {}
    setEditDimensions({
      height: String(curDim.height || '36px'),
      paddingX: String(curDim.paddingX || '16px'),
      paddingY: String(curDim.paddingY || '8px'),
      borderRadius: String(curDim.borderRadius || '8px'),
      fontSize: String(curDim.fontSize || '14px'),
    })
    setSaveSuccess(false)
    setRegenMessage('')
  }

  // Handle Save Dimensions to Canonical Spec
  const handleSaveDimensions = async () => {
    setIsSaving(true)
    setSaveSuccess(false)

    try {
      const updatedDimensions = {
        ...(currentComponent.dimensions || {}),
        [activeSize]: {
          ...(currentComponent.dimensions?.[activeSize] || {}),
          height: editDimensions.height,
          paddingX: editDimensions.paddingX,
          paddingY: editDimensions.paddingY,
          borderRadius: editDimensions.borderRadius,
          fontSize: editDimensions.fontSize,
        },
      }

      const res = await fetch(
        `/api/v1/projects/${projectId}/components/${encodeURIComponent(currentComponent.name)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            updates: {
              dimensions: updatedDimensions,
            },
          }),
        }
      )

      if (res.ok) {
        const data = await res.json()
        setComponents((prev) =>
          prev.map((c) => (c.name === currentComponent.name ? data.component : c))
        )
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 2500)
      }
    } catch (err) {
      console.error('Failed to save dimension updates:', err)
    } finally {
      setIsSaving(false)
    }
  }

  // Handle AI Single Component Regeneration
  const handleRegenerate = async () => {
    setIsRegenerating(true)
    setRegenMessage('AI generating refined component specification...')

    try {
      const res = await fetch(
        `/api/v1/projects/${projectId}/components/${encodeURIComponent(currentComponent.name)}/regenerate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instructions: regenInstructions || 'Optimize tokens and geometry for production fidelity',
          }),
        }
      )

      if (res.ok) {
        const data = await res.json()
        setComponents((prev) =>
          prev.map((c) => (c.name === currentComponent.name ? data.component : c))
        )
        setRegenMessage(`Regenerated via ${data.model || 'DeepSeek V4.1 Flash'} (${data.latencyMs}ms)`)
        setTimeout(() => setRegenMessage(''), 4000)
      } else {
        setRegenMessage('Regeneration failed. Try another prompt.')
      }
    } catch (err: any) {
      setRegenMessage(`Error: ${err.message}`)
    } finally {
      setIsRegenerating(false)
    }
  }

  // Copy code snippet
  const handleCopyCode = () => {
    const code =
      currentComponent.codeOutput?.react ||
      `// React Component: ${currentComponent.name}\nexport function ${currentComponent.name}() {\n  return <div className="${currentComponent.codeOutput?.tailwind || ''}">{/* ... */}</div>;\n}`
    navigator.clipboard.writeText(code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  // Dynamic preview styling
  const previewStyles = useMemo(() => {
    const sizeDim = currentComponent.dimensions?.[activeSize] || {}
    const h = editDimensions.height || sizeDim.height || '36px'
    const px = editDimensions.paddingX || sizeDim.paddingX || '16px'
    const py = editDimensions.paddingY || sizeDim.paddingY || '8px'
    const br = editDimensions.borderRadius || sizeDim.borderRadius || '8px'
    const fs = editDimensions.fontSize || sizeDim.fontSize || '14px'

    return {
      height: typeof h === 'number' ? `${h}px` : h,
      paddingLeft: typeof px === 'number' ? `${px}px` : px,
      paddingRight: typeof px === 'number' ? `${px}px` : px,
      paddingTop: typeof py === 'number' ? `${py}px` : py,
      paddingBottom: typeof py === 'number' ? `${py}px` : py,
      borderRadius: typeof br === 'number' ? `${br}px` : br,
      fontSize: typeof fs === 'number' ? `${fs}px` : fs,
    }
  }, [currentComponent, activeSize, editDimensions])

  // Component categories count map
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: components.length }
    for (const c of components) {
      counts[c.category] = (counts[c.category] || 0) + 1
    }
    return counts
  }, [components])

  return (
    <div className="mx-auto max-w-7xl pb-16 space-y-6">
      {/* Studio Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--border-default)] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            <ComponentIcon size={14} />
            <span>Phase 5 — Component Studio</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Component Studio & Live Playground
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            27 canonical components spanning 6 categories. Inspect anatomy, tune dimensions inline, test states, and copy production React code.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="px-2.5 py-1 text-xs font-mono font-medium">
            {components.length} Components Active
          </Badge>
          <div className="flex items-center rounded-lg border border-[var(--border-default)] p-0.5 bg-[var(--surface-primary)]">
            <button
              type="button"
              onClick={() => setPreviewTheme('light')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                previewTheme === 'light'
                  ? 'bg-[var(--action-primary)] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sun size={13} />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewTheme('dark')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                previewTheme === 'dark'
                  ? 'bg-[var(--action-primary)] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Moon size={13} />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Pills & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id
            const count = categoryCounts[cat.id] || 0
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--action-primary)] text-white shadow-xs'
                    : 'border border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[var(--surface-tertiary)] text-[var(--text-tertiary)]'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search size={14} className="absolute left-3 top-2.5 text-[var(--text-tertiary)]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter components..."
            className="pl-8 text-xs h-8"
          />
        </div>
      </div>

      {/* 3-Panel Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ============================================================
            PANEL 1: Component Catalog Selector (3 cols)
            ============================================================ */}
        <div className="lg:col-span-3 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
              Component Inventory ({filteredComponents.length})
            </span>
          </div>

          <div className="max-h-[680px] overflow-y-auto space-y-1.5 pr-1 rounded-[var(--radius-lg)] border border-[var(--border-default)] p-2 bg-[var(--surface-primary)]">
            {filteredComponents.map((comp) => {
              const isSelected = comp.name === currentComponent.name
              return (
                <button
                  key={comp.name}
                  type="button"
                  onClick={() => handleSelectComponent(comp)}
                  className={`w-full text-left rounded-[var(--radius-md)] p-2.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'border border-[var(--action-primary)] bg-[var(--surface-secondary)] shadow-xs'
                      : 'border border-transparent hover:border-[var(--border-default)] hover:bg-[var(--surface-secondary)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-xs text-[var(--text-primary)]">
                      {comp.name}
                    </span>
                    <Badge variant="outline" className="text-[10px] capitalize font-mono">
                      {comp.category}
                    </Badge>
                  </div>
                  <p className="line-clamp-1 text-[11px] text-[var(--text-secondary)]">
                    {comp.description}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-[10px] text-[var(--text-tertiary)]">
                    <span>{comp.variants.length} variants</span>
                    <span>•</span>
                    <span>{comp.sizes.length} sizes</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* ============================================================
            PANEL 2: Live Playground Canvas (5 cols)
            ============================================================ */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="overflow-hidden border-[var(--border-default)]">
            <CardHeader className="border-b border-[var(--border-default)] bg-[var(--surface-primary)] pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base">{currentComponent.name}</CardTitle>
                    <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                      {currentComponent.category}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs mt-0.5">
                    {currentComponent.description}
                  </CardDescription>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                    Canonical Spec
                  </span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4">
              {/* Playground Controls Bar */}
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 bg-[var(--surface-secondary)] text-xs">
                {/* Variants Switcher */}
                <div className="space-y-1.5">
                  <span className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                    Variant
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentComponent.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setActiveVariant(v)}
                        className={`rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                          activeVariant === v
                            ? 'bg-[var(--action-primary)] text-white shadow-xs'
                            : 'border border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size & State Row */}
                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-[var(--border-default)]">
                  {/* Size Switcher */}
                  <div className="space-y-1.5">
                    <span className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Size
                    </span>
                    <div className="flex gap-1.5">
                      {currentComponent.sizes.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setActiveSize(s)
                            const d = currentComponent.dimensions?.[s] || {}
                            setEditDimensions({
                              height: String(d.height || '36px'),
                              paddingX: String(d.paddingX || '16px'),
                              paddingY: String(d.paddingY || '8px'),
                              borderRadius: String(d.borderRadius || '8px'),
                              fontSize: String(d.fontSize || '14px'),
                            })
                          }}
                          className={`rounded px-2 py-0.5 text-xs font-mono font-medium uppercase transition-colors cursor-pointer ${
                            activeSize === s
                              ? 'bg-[var(--action-primary)] text-white shadow-xs'
                              : 'border border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* State Switcher */}
                  <div className="space-y-1.5">
                    <span className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Interaction State
                    </span>
                    <select
                      value={activeState}
                      onChange={(e) => setActiveState(e.target.value)}
                      className="w-full rounded border border-[var(--border-default)] bg-[var(--surface-primary)] px-2 py-1 text-xs text-[var(--text-primary)] focus:outline-none"
                    >
                      {currentComponent.states.map((st) => (
                        <option key={st} value={st}>
                          {st.charAt(0).toUpperCase() + st.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Interactive Props Inputs */}
                <div className="pt-2 border-t border-[var(--border-default)] flex flex-wrap items-center gap-4">
                  <div className="flex-1 min-w-[140px]">
                    <Input
                      value={customLabel}
                      onChange={(e) => setCustomLabel(e.target.value)}
                      placeholder={`Custom ${currentComponent.name} label...`}
                      className="h-7 text-xs"
                    />
                  </div>
                  <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={hasIcon}
                      onChange={(e) => setHasIcon(e.target.checked)}
                      className="rounded border-[var(--border-default)] text-[var(--action-primary)] focus:ring-0"
                    />
                    <span>Show Icon</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isDisabled}
                      onChange={(e) => setIsDisabled(e.target.checked)}
                      className="rounded border-[var(--border-default)] text-[var(--action-primary)] focus:ring-0"
                    />
                    <span>Disabled</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isLoading}
                      onChange={(e) => setIsLoading(e.target.checked)}
                      className="rounded border-[var(--border-default)] text-[var(--action-primary)] focus:ring-0"
                    />
                    <span>Loading</span>
                  </label>
                </div>
              </div>

              {/* RENDERED PLAYGROUND CANVAS */}
              <div
                className={`relative flex min-h-[260px] items-center justify-center rounded-[var(--radius-lg)] border p-8 transition-colors ${
                  previewTheme === 'dark'
                    ? 'border-neutral-800 bg-neutral-950 text-neutral-100'
                    : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-primary)]'
                }`}
              >
                {/* Live Rendered Target */}
                <RenderLiveComponent
                  name={currentComponent.name}
                  category={currentComponent.category}
                  variant={activeVariant}
                  size={activeSize}
                  state={activeState}
                  label={customLabel || `${currentComponent.name} (${activeVariant})`}
                  hasIcon={hasIcon}
                  disabled={isDisabled || activeState === 'disabled'}
                  isLoading={isLoading || activeState === 'loading'}
                  style={previewStyles}
                  theme={previewTheme}
                />

                {/* Overlay Badge Indicating Active Mode */}
                <span className="absolute bottom-2.5 right-3 text-[10px] font-mono text-[var(--text-tertiary)]">
                  Mode: {previewTheme.toUpperCase()} • {activeVariant} • {activeSize}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ============================================================
            PANEL 3: Inspector, Anatomy, Dimensions, Code, AI (4 cols)
            ============================================================ */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="border-[var(--border-default)]">
            {/* Inspector Navigation Tabs */}
            <div className="flex border-b border-[var(--border-default)] bg-[var(--surface-primary)] p-1 text-xs">
              <button
                type="button"
                onClick={() => setInspectorTab('anatomy')}
                className={`flex-1 rounded py-1.5 text-center font-medium transition-colors cursor-pointer ${
                  inspectorTab === 'anatomy'
                    ? 'bg-[var(--action-primary)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Anatomy
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('dimensions')}
                className={`flex-1 rounded py-1.5 text-center font-medium transition-colors cursor-pointer ${
                  inspectorTab === 'dimensions'
                    ? 'bg-[var(--action-primary)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Geometry
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('tokens')}
                className={`flex-1 rounded py-1.5 text-center font-medium transition-colors cursor-pointer ${
                  inspectorTab === 'tokens'
                    ? 'bg-[var(--action-primary)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Tokens
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('code')}
                className={`flex-1 rounded py-1.5 text-center font-medium transition-colors cursor-pointer ${
                  inspectorTab === 'code'
                    ? 'bg-[var(--action-primary)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Code
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('ai')}
                className={`flex-1 rounded py-1.5 text-center font-medium transition-colors cursor-pointer ${
                  inspectorTab === 'ai'
                    ? 'bg-[var(--action-primary)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Regenerate
              </button>
            </div>

            <CardContent className="p-4 space-y-4">
              {/* TAB 1: ANATOMY BREAKDOWN */}
              {inspectorTab === 'anatomy' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                      Component Anatomy
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      Slot Architecture
                    </Badge>
                  </div>

                  <div className="space-y-2 text-xs">
                    {currentComponent.anatomy?.container && (
                      <div className="rounded border border-[var(--border-default)] p-2 bg-[var(--surface-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)] block mb-0.5">
                          1. Container Frame
                        </span>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {currentComponent.anatomy.container}
                        </p>
                      </div>
                    )}

                    {currentComponent.anatomy?.leadingElement && (
                      <div className="rounded border border-[var(--border-default)] p-2 bg-[var(--surface-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)] block mb-0.5">
                          2. Leading Slot
                        </span>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {currentComponent.anatomy.leadingElement}
                        </p>
                      </div>
                    )}

                    {currentComponent.anatomy?.label && (
                      <div className="rounded border border-[var(--border-default)] p-2 bg-[var(--surface-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)] block mb-0.5">
                          3. Core Label
                        </span>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {currentComponent.anatomy.label}
                        </p>
                      </div>
                    )}

                    {currentComponent.anatomy?.trailingElement && (
                      <div className="rounded border border-[var(--border-default)] p-2 bg-[var(--surface-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)] block mb-0.5">
                          4. Trailing Slot
                        </span>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {currentComponent.anatomy.trailingElement}
                        </p>
                      </div>
                    )}

                    {currentComponent.anatomy?.content && (
                      <div className="rounded border border-[var(--border-default)] p-2 bg-[var(--surface-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)] block mb-0.5">
                          Content Viewport
                        </span>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {currentComponent.anatomy.content}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: GEOMETRY & DIMENSIONS INLINE EDITOR */}
              {inspectorTab === 'dimensions' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] block">
                        Inline Geometry Editor
                      </span>
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        Tuning size &apos;{activeSize}&apos; in real-time
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="space-y-1">
                      <Label htmlFor="dim-height" className="text-xs">
                        Height / Min-Height
                      </Label>
                      <Input
                        id="dim-height"
                        value={editDimensions.height}
                        onChange={(e) =>
                          setEditDimensions({ ...editDimensions, height: e.target.value })
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="dim-px" className="text-xs">
                          Padding X
                        </Label>
                        <Input
                          id="dim-px"
                          value={editDimensions.paddingX}
                          onChange={(e) =>
                            setEditDimensions({ ...editDimensions, paddingX: e.target.value })
                          }
                          className="h-8 font-mono text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="dim-py" className="text-xs">
                          Padding Y
                        </Label>
                        <Input
                          id="dim-py"
                          value={editDimensions.paddingY}
                          onChange={(e) =>
                            setEditDimensions({ ...editDimensions, paddingY: e.target.value })
                          }
                          className="h-8 font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="dim-radius" className="text-xs">
                          Border Radius
                        </Label>
                        <Input
                          id="dim-radius"
                          value={editDimensions.borderRadius}
                          onChange={(e) =>
                            setEditDimensions({ ...editDimensions, borderRadius: e.target.value })
                          }
                          className="h-8 font-mono text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="dim-fs" className="text-xs">
                          Font Size
                        </Label>
                        <Input
                          id="dim-fs"
                          value={editDimensions.fontSize}
                          onChange={(e) =>
                            setEditDimensions({ ...editDimensions, fontSize: e.target.value })
                          }
                          className="h-8 font-mono text-xs"
                        />
                      </div>
                    </div>

                    <Button
                      type="button"
                      onClick={handleSaveDimensions}
                      disabled={isSaving}
                      className="w-full mt-2 h-8 text-xs gap-1.5"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 size={13} className="animate-spin" />
                          <span>Persisting Changes...</span>
                        </>
                      ) : saveSuccess ? (
                        <>
                          <Check size={13} className="text-emerald-400" />
                          <span>Saved to Canonical Spec!</span>
                        </>
                      ) : (
                        <>
                          <Save size={13} />
                          <span>Save Changes to Canonical Spec</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {/* TAB 3: TOKEN BINDINGS */}
              {inspectorTab === 'tokens' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                      Semantic Token Bindings
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {Object.keys(currentComponent.tokens || {}).length} Bound
                    </Badge>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {Object.entries(currentComponent.tokens || {}).map(([prop, tokenPath]) => (
                      <div
                        key={prop}
                        className="flex items-center justify-between rounded border border-[var(--border-default)] p-2 bg-[var(--surface-secondary)]"
                      >
                        <div>
                          <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                            {prop}
                          </span>
                          <p className="text-[10px] text-[var(--text-tertiary)]">Property</p>
                        </div>
                        <div className="text-right">
                          <span className="rounded bg-[var(--surface-primary)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)] border border-[var(--border-default)]">
                            {tokenPath}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: CODE OUTPUT */}
              {inspectorTab === 'code' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                      Production React Code
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleCopyCode}
                      className="h-7 px-2.5 text-xs gap-1"
                    >
                      {copiedCode ? (
                        <>
                          <Check size={12} className="text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copy</span>
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-neutral-900 p-3 text-[11px] font-mono text-neutral-100 overflow-x-auto max-h-[300px]">
                    <pre>
                      <code>
                        {currentComponent.codeOutput?.react ||
                          `export function ${currentComponent.name}({ variant = 'primary', size = 'md', ...props }) {\n  return <div className="${currentComponent.codeOutput?.tailwind || ''}" {...props} />;\n}`}
                      </code>
                    </pre>
                  </div>

                  {currentComponent.codeOutput?.types && (
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-semibold text-[var(--text-tertiary)]">
                        TypeScript Interface
                      </span>
                      <div className="rounded border border-[var(--border-default)] bg-neutral-900 p-2 text-[10px] font-mono text-neutral-200">
                        <pre>
                          <code>{currentComponent.codeOutput.types}</code>
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: AI REGENERATION */}
              {inspectorTab === 'ai' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] block">
                        AI Single Component Refinement
                      </span>
                      <span className="text-[10px] text-[var(--text-secondary)]">
                        DeepSeek V4.1 Flash (Code Generator)
                      </span>
                    </div>
                    <Sparkles size={14} className="text-amber-500" />
                  </div>

                  <div className="space-y-2 text-xs">
                    <Textarea
                      rows={4}
                      value={regenInstructions}
                      onChange={(e) => setRegenInstructions(e.target.value)}
                      placeholder="e.g. Add a subtle danger variant, adjust focus ring to 3px offset, and optimize mobile touch targets..."
                      className="text-xs"
                    />

                    <Button
                      type="button"
                      onClick={handleRegenerate}
                      disabled={isRegenerating}
                      className="w-full h-8 text-xs gap-1.5"
                    >
                      {isRegenerating ? (
                        <>
                          <Loader2 size={13} className="animate-spin" />
                          <span>Regenerating Component...</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw size={13} />
                          <span>Regenerate {currentComponent.name}</span>
                        </>
                      )}
                    </Button>

                    {regenMessage && (
                      <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        {regenMessage}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

/**
 * Interactive Live Component Renderer
 * Dynamically mounts the appropriate UI representation with custom dimensions and active tokens.
 */
function RenderLiveComponent({
  name,
  category,
  variant,
  size,
  state,
  label,
  hasIcon,
  disabled,
  isLoading,
  style,
  theme,
}: {
  name: string
  category: ComponentCategory
  variant: string
  size: string
  state: string
  label: string
  hasIcon: boolean
  disabled: boolean
  isLoading: boolean
  style: React.CSSProperties
  theme: 'light' | 'dark'
}) {
  const isDark = theme === 'dark'

  switch (name) {
    case 'Button': {
      let variantClasses = 'bg-[#121212] text-white hover:bg-[#333333]'
      if (variant === 'secondary') variantClasses = 'bg-neutral-100 text-neutral-900 border border-neutral-300 hover:bg-neutral-200'
      if (variant === 'outline') variantClasses = 'border border-neutral-300 bg-transparent text-neutral-900 hover:bg-neutral-100'
      if (variant === 'ghost') variantClasses = 'bg-transparent text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
      if (variant === 'danger') variantClasses = 'bg-red-600 text-white hover:bg-red-700'

      if (isDark) {
        if (variant === 'primary') variantClasses = 'bg-white text-neutral-900 hover:bg-neutral-200'
        if (variant === 'secondary') variantClasses = 'bg-neutral-800 text-neutral-100 border border-neutral-700 hover:bg-neutral-700'
        if (variant === 'outline') variantClasses = 'border border-neutral-700 bg-transparent text-neutral-100 hover:bg-neutral-800'
        if (variant === 'ghost') variantClasses = 'bg-transparent text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100'
      }

      return (
        <button
          type="button"
          disabled={disabled}
          style={style}
          className={`inline-flex items-center justify-center font-medium transition-all shadow-xs cursor-pointer select-none ${variantClasses} ${
            disabled ? 'opacity-50 pointer-events-none' : ''
          }`}
        >
          {isLoading && <Loader2 size={14} className="animate-spin mr-1.5" />}
          {hasIcon && !isLoading && <Sparkles size={14} className="mr-1.5 opacity-80" />}
          <span>{label}</span>
        </button>
      )
    }

    case 'IconButton': {
      return (
        <button
          type="button"
          disabled={disabled}
          style={{ width: style.height, height: style.height, borderRadius: style.borderRadius }}
          className={`inline-flex items-center justify-center border transition-all cursor-pointer ${
            isDark
              ? 'border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800'
              : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-100'
          } ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <Sparkles size={16} />
        </button>
      )
    }

    case 'ButtonGroup': {
      return (
        <div className="inline-flex rounded-md shadow-xs -space-x-px" role="group">
          <button
            type="button"
            className={`px-3 py-1.5 text-xs font-medium rounded-l-md border ${
              isDark
                ? 'border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800'
                : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
            }`}
          >
            Left Action
          </button>
          <button
            type="button"
            className={`px-3 py-1.5 text-xs font-medium border ${
              isDark
                ? 'border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800'
                : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
            }`}
          >
            Center
          </button>
          <button
            type="button"
            className={`px-3 py-1.5 text-xs font-medium rounded-r-md border ${
              isDark
                ? 'border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800'
                : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
            }`}
          >
            Right Action
          </button>
        </div>
      )
    }

    case 'Input': {
      return (
        <div className="w-full max-w-xs space-y-1.5 text-left">
          <label className={`text-xs font-medium ${isDark ? 'text-neutral-200' : 'text-neutral-700'}`}>
            {label}
          </label>
          <div className="relative">
            {hasIcon && (
              <Search
                size={14}
                className="absolute left-2.5 top-2.5 text-neutral-400 pointer-events-none"
              />
            )}
            <input
              type="text"
              disabled={disabled}
              placeholder="Enter value..."
              defaultValue="apex.design.system"
              style={style}
              className={`w-full border transition-colors focus:outline-none focus:ring-1 focus:ring-neutral-900 ${
                hasIcon ? 'pl-8' : ''
              } ${
                isDark
                  ? 'border-neutral-700 bg-neutral-900 text-neutral-100 placeholder:text-neutral-500'
                  : 'border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400'
              } ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
            />
          </div>
        </div>
      )
    }

    case 'Textarea': {
      return (
        <div className="w-full max-w-sm space-y-1.5 text-left">
          <label className={`text-xs font-medium ${isDark ? 'text-neutral-200' : 'text-neutral-700'}`}>
            {label}
          </label>
          <textarea
            rows={3}
            disabled={disabled}
            defaultValue="Canonical multi-line textarea with accessible border focus ring."
            style={{ borderRadius: style.borderRadius, fontSize: style.fontSize }}
            className={`w-full border p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-neutral-900 ${
              isDark
                ? 'border-neutral-700 bg-neutral-900 text-neutral-100'
                : 'border-neutral-200 bg-white text-neutral-900'
            } ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
          />
        </div>
      )
    }

    case 'Badge': {
      let badgeStyle = 'bg-neutral-100 text-neutral-800 border-neutral-200'
      if (variant === 'secondary') badgeStyle = 'bg-neutral-200 text-neutral-900 border-transparent'
      if (variant === 'outline') badgeStyle = 'bg-transparent text-neutral-700 border-neutral-300'
      if (variant === 'success') badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200'
      if (variant === 'warning') badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200'
      if (variant === 'danger') badgeStyle = 'bg-red-50 text-red-700 border-red-200'

      if (isDark) {
        if (variant === 'default') badgeStyle = 'bg-neutral-800 text-neutral-100 border-neutral-700'
        if (variant === 'outline') badgeStyle = 'bg-transparent text-neutral-200 border-neutral-700'
      }

      return (
        <span
          style={style}
          className={`inline-flex items-center gap-1.5 border font-medium ${badgeStyle}`}
        >
          {hasIcon && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
          <span>{label}</span>
        </span>
      )
    }

    case 'Alert': {
      return (
        <div
          style={{ borderRadius: style.borderRadius }}
          className={`flex items-start gap-3 border p-4 max-w-md ${
            isDark
              ? 'border-neutral-700 bg-neutral-900 text-neutral-100'
              : 'border-neutral-200 bg-neutral-50 text-neutral-900'
          }`}
        >
          <Info size={16} className="mt-0.5 text-blue-500 shrink-0" />
          <div className="space-y-0.5 text-left text-xs">
            <span className="font-semibold block">{label}</span>
            <p className="text-neutral-500 dark:text-neutral-400">
              This is a canonical alert notification providing high-contrast contextual awareness.
            </p>
          </div>
        </div>
      )
    }

    case 'Card': {
      return (
        <div
          style={style}
          className={`border max-w-sm text-left shadow-xs space-y-3 ${
            isDark
              ? 'border-neutral-800 bg-neutral-900 text-neutral-100'
              : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-sm">{label}</span>
            <Badge variant="outline" className="text-[10px]">
              Surface
            </Badge>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Structured surface module grouping child actions, tokens, and data metrics into a single cohesive frame.
          </p>
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-neutral-100 dark:border-neutral-800">
            <Button size="sm" variant="outline">
              Details
            </Button>
            <Button size="sm">Action</Button>
          </div>
        </div>
      )
    }

    case 'Switch': {
      return (
        <div className="flex items-center gap-3">
          <div
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
              disabled ? 'opacity-50' : ''
            } ${isDark ? 'bg-emerald-500' : 'bg-neutral-900'}`}
          >
            <span
              className="translate-x-5 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out"
            />
          </div>
          <span className={`text-xs font-medium ${isDark ? 'text-neutral-200' : 'text-neutral-700'}`}>
            {label}
          </span>
        </div>
      )
    }

    case 'Checkbox': {
      return (
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <div
            className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
              isDark ? 'bg-neutral-100 text-neutral-900' : 'bg-neutral-900 text-white'
            }`}
          >
            <CheckIcon size={12} strokeWidth={3} />
          </div>
          <span className={`text-xs font-medium ${isDark ? 'text-neutral-200' : 'text-neutral-700'}`}>
            {label}
          </span>
        </label>
      )
    }

    case 'Progress': {
      return (
        <div className="w-full max-w-xs space-y-1.5 text-left">
          <div className="flex justify-between text-xs font-medium text-neutral-500">
            <span>{label}</span>
            <span>72%</span>
          </div>
          <div
            style={{ height: style.height || '8px', borderRadius: style.borderRadius }}
            className="w-full overflow-hidden bg-neutral-200 dark:bg-neutral-800"
          >
            <div
              className={`h-full transition-all ${isDark ? 'bg-emerald-400' : 'bg-neutral-900'}`}
              style={{ width: '72%' }}
            />
          </div>
        </div>
      )
    }

    case 'Spinner': {
      return (
        <div className="flex items-center gap-2">
          <Loader2
            size={24}
            className={`animate-spin ${isDark ? 'text-neutral-200' : 'text-neutral-900'}`}
          />
          <span className={`text-xs font-medium ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
            {label}
          </span>
        </div>
      )
    }

    case 'Avatar': {
      return (
        <div
          style={{ width: style.height || '36px', height: style.height || '36px', borderRadius: style.borderRadius }}
          className={`flex items-center justify-center border font-bold text-xs shadow-xs ${
            isDark
              ? 'border-neutral-700 bg-neutral-800 text-neutral-100'
              : 'border-neutral-200 bg-neutral-900 text-white'
          }`}
        >
          DS
        </div>
      )
    }

    case 'StatCard': {
      return (
        <div
          style={style}
          className={`border max-w-xs text-left space-y-1.5 shadow-xs ${
            isDark
              ? 'border-neutral-800 bg-neutral-900 text-neutral-100'
              : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <span className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">
            {label}
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight">$84,230</span>
            <span className="text-xs font-semibold text-emerald-500 font-mono">+12.4%</span>
          </div>
        </div>
      )
    }

    default: {
      return (
        <div
          style={style}
          className={`border inline-flex items-center justify-center font-medium shadow-xs ${
            isDark
              ? 'border-neutral-700 bg-neutral-900 text-neutral-100'
              : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <span>{label}</span>
        </div>
      )
    }
  }
}

