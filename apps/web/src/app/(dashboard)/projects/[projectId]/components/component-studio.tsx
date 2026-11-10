'use client'

import React, { useState, useMemo } from 'react'
import {
  Component as ComponentIcon,
  Sparkles,
  SlidersHorizontal,
  Code2,
  Copy,
  Check,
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
  ChevronUp,
  Check as CheckIcon,
  Loader2,
  Lock,
  TrendingUp,
  TrendingDown,
  DollarSign,
  X,
  ChevronRight,
  User,
  Settings,
  Send,
  Bot,
  MessageSquare,
  Terminal,
  HelpCircle,
  Bell,
  CheckCheck,
  Eye,
  Sliders,
  Star,
  Upload,
  Calendar as CalendarIcon,
  BarChart3,
  Command,
  MoreVertical,
} from 'lucide-react'
import {
  Button,
  Input,
  NumberInput,
  CustomSelect,
  Textarea,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  ComponentRenderer,
  isComponentRegistered,
} from '@ds-os/ui'
import { useTheme } from '@/providers/theme-provider'
import {
  getComponentShowcase,
  isMatrixSupported,
  CANONICAL_COMPONENTS,
  type ComponentSpecification,
  type ComponentCategory,
  type ComponentShowcase,
} from '@ds-os/design-core'

const CATEGORIES: { id: ComponentCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Components' },
  { id: 'actions', label: 'Actions' },
  { id: 'forms', label: 'Forms' },
  { id: 'layout' as any, label: 'Layout' },
  { id: 'feedback', label: 'Feedback' },
]

export const INTERACTION_STATES = [
  'Default',
  'Hover',
  'Focused',
  'Filled',
  'Loading',
  'Disabled',
  'Error',
]

// Constant border styling classes for variant and size controls to prevent layout shift
export const VARIANT_BUTTON_BASE_CLASS =
  'shrink-0 select-none rounded px-2.5 py-1 text-xs font-medium capitalize border'
export const SIZE_BUTTON_BASE_CLASS =
  'shrink-0 select-none rounded px-2 py-0.5 text-xs font-mono font-medium border'

export function capitalize(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export function getVariantPixelHeight(
  comp: ComponentSpecification,
  variant: string,
  size: string
): string {
  const normVar = variant.toLowerCase()
  if (normVar === 'compact') return '32px'
  if (normVar === 'expanded') return '48px'
  if (normVar === 'default' || normVar === 'primary') {
    if (size === 'sm') return '32px'
    if (size === 'lg') return '48px'
    return '40px'
  }
  const specH = comp.dimensions?.[size]?.height
  if (specH) return String(specH)
  if (size === 'sm') return '32px'
  if (size === 'lg') return '48px'
  return '40px'
}

export function getVariantDescription(componentName: string, variant: string): string {
  const normVar = variant.toLowerCase()
  if (normVar === 'default' || normVar === 'primary') {
    return `Standard ${componentName.toLowerCase()} with balanced padding.`
  }
  if (normVar === 'compact') {
    return 'Smaller height for dense interfaces.'
  }
  if (normVar === 'expanded') {
    return `Larger, more prominent ${componentName.toLowerCase()}.`
  }
  if (normVar === 'secondary') {
    return 'Alternative styling with subtle border and neutral surface.'
  }
  if (normVar === 'outline') {
    return 'Transparent background with distinct semantic border.'
  }
  if (normVar === 'ghost') {
    return 'Subtle borderless appearance that elevates on interaction.'
  }
  if (normVar === 'filled') {
    return 'Solid surface background for high-contrast visibility.'
  }
  if (normVar === 'flushed') {
    return 'Minimal bottom-border underline treatment.'
  }
  if (normVar === 'danger' || normVar === 'destructive') {
    return 'High-urgency treatment for destructive actions.'
  }
  if (normVar === 'dropdown') {
    return 'Compact trigger opening a floating overlay menu.'
  }
  if (normVar === 'segmented') {
    return 'Inline segmented options for direct selection.'
  }
  return `Specialized ${variant} layout treatment with optimized geometry.`
}

export function getStateDescription(componentName: string, state: string): string {
  switch (state.toLowerCase()) {
    case 'default':
      return 'Initial, idle state.'
    case 'hover':
      return 'Mouse over the input.'
    case 'focused':
    case 'focus':
      return 'Input is active and ready for typing.'
    case 'filled':
      return 'User has entered a search query.'
    case 'loading':
      return 'Searching or fetching results.'
    case 'disabled':
      return 'Not interactive.'
    case 'error':
      return 'Invalid input or search failed.'
    default:
      return `${state} interaction state.`
  }
}

export interface ComponentStudioProps {
  projectId: string
  initialComponents: ComponentSpecification[]
  primaryColor?: string
  secondaryColor?: string
}

// Canonical production components
const CANONICAL_NAMES = [
  'Button',
  'IconButton',
  'Input',
  'SearchInput',
  'Textarea',
  'Alert',
  'SegmentedControl',
  'Card',
  'Checkbox',
  'Switch',
  'RadioGroup',
  'Chip',
  'Progress',
]

export function ComponentStudio({
  projectId,
  initialComponents,
  primaryColor = '#635bff',
  secondaryColor = '#06b6d4',
}: ComponentStudioProps) {

  const productionComponents = useMemo(() => {
    const canonicalMap = new Map<string, ComponentSpecification>()
    CANONICAL_COMPONENTS.forEach((c) => canonicalMap.set(c.name.toLowerCase(), c))

    const activeList: ComponentSpecification[] = []
    const seen = new Set<string>()

    for (const name of CANONICAL_NAMES) {
      const lower = name.toLowerCase()
      const fromInitial = initialComponents.find((c) => c.name.toLowerCase() === lower)
      const fromCanonical = canonicalMap.get(lower)

      if (fromCanonical) {
        activeList.push({
          ...fromCanonical,
          ...(fromInitial
            ? {
                ...fromInitial,
                variants: fromCanonical.variants,
                codeOutput: fromCanonical.codeOutput || fromInitial.codeOutput,
              }
            : {}),
        })
      } else if (fromInitial) {
        activeList.push(fromInitial)
      }
      seen.add(lower)
    }

    return activeList.length > 0 ? activeList : CANONICAL_COMPONENTS
  }, [initialComponents])

  const [components, setComponents] = useState<ComponentSpecification[]>(productionComponents)
  const [selectedScope, setSelectedScope] = useState<'all' | 'core' | 'extended'>('all')
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedComponentName, setSelectedComponentName] = useState<string>(
    productionComponents.find((c) => c.name === 'Button')?.name ??
      productionComponents[0]?.name ??
      'Button'
  )

  // Playground state (Inverted contrast: canvas is black when product theme is light, white when product theme is black)
  const { resolvedTheme } = useTheme()
  const previewTheme: 'light' | 'dark' = resolvedTheme === 'dark' ? 'light' : 'dark'
  const [activeVariant, setActiveVariant] = useState<string>(
    productionComponents.find((c) => c.name === 'Button')?.variants[0] || 'primary'
  )
  const [activeSize, setActiveSize] = useState<string>('md')
  const [activeState, setActiveState] = useState<string>('All States')
  const [customLabel, setCustomLabel] = useState<string>('')
  const [hasIcon, setHasIcon] = useState<boolean>(true)
  const [isDisabled, setIsDisabled] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)

  // Inspector tabs: 'code' | 'dimensions'
  const [inspectorTab, setInspectorTab] = useState<'code' | 'dimensions'>('code')
  const [codeLanguageTab, setCodeLanguageTab] = useState<'react' | 'html' | 'css' | 'types'>('react')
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
      // Exclude Sidebar and Navbar from Navigation category per user directive
      if (comp.category === 'navigation' && (comp.name === 'Sidebar' || comp.name === 'Navbar')) {
        return false
      }
      const matchScope =
        selectedScope === 'all' ||
        (selectedScope === 'core' && (comp.namespace === 'core' || !comp.namespace)) ||
        (selectedScope === 'extended' && comp.namespace === 'extended')
      const matchCat = selectedCategory === 'all' || comp.category === selectedCategory
      const matchSearch =
        !searchQuery ||
        comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.description?.toLowerCase().includes(searchQuery.toLowerCase())
      return matchScope && matchCat && matchSearch
    })
  }, [components, selectedScope, selectedCategory, searchQuery])

  // Active component specification
  const currentComponent: ComponentSpecification = useMemo(() => {
    const found = components.find((c) => c.name === selectedComponentName)
    return (
      found ||
      filteredComponents[0] ||
      components[0] ||
      productionComponents[0] ||
      CANONICAL_COMPONENTS[0]!
    )
  }, [components, selectedComponentName, filteredComponents, productionComponents])

  // Active component showcase configuration (authoritative variants and states)
  const currentShowcase = useMemo(() => {
    return getComponentShowcase(currentComponent?.name || 'Button')
  }, [currentComponent?.name])

  // Update selected component and sync dimension controls
  const handleSelectComponent = (comp: ComponentSpecification) => {
    setSelectedComponentName(comp.name)
    const showcase = getComponentShowcase(comp.name)
    setActiveVariant(showcase?.variants[0]?.id || comp.variants[0] || 'default')
    setActiveSize(comp.sizes.includes('md') ? 'md' : comp.sizes[0] || 'md')
    setActiveState('All States')
    setCustomLabel('')
    setIsDisabled(false)
    setIsLoading(false)

    // Sync dimensions
    const curDim = comp.dimensions?.['md'] || comp.dimensions?.[comp.sizes[0] || ''] || {}
    const defaultH = comp.name === 'Card' ? '144px' : '36px'
    const defaultPY = comp.name === 'Card' ? '16px' : '8px'
    const defaultBR = comp.name === 'Card' ? '12px' : '8px'
    setEditDimensions({
      height: String(curDim.height || defaultH),
      paddingX: String(curDim.paddingX || '16px'),
      paddingY: String(curDim.paddingY || defaultPY),
      borderRadius: String(curDim.borderRadius || defaultBR),
      fontSize: String(curDim.fontSize || '14px'),
    })
    setSaveSuccess(false)
    setRegenMessage('')
  }

  // Handle Category tab change: select category AND auto-select first matching component
  const handleCategoryChange = (catId: ComponentCategory | 'all') => {
    setSelectedCategory(catId)
    const matching = components.filter((comp) => {
      if (comp.category === 'navigation' && (comp.name === 'Sidebar' || comp.name === 'Navbar')) {
        return false
      }
      const matchScope =
        selectedScope === 'all' ||
        (selectedScope === 'core' && (comp.namespace === 'core' || !comp.namespace)) ||
        (selectedScope === 'extended' && comp.namespace === 'extended')
      const matchCat = catId === 'all' || comp.category === catId
      const matchSearch =
        !searchQuery ||
        comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.description?.toLowerCase().includes(searchQuery.toLowerCase())
      return matchScope && matchCat && matchSearch
    })

    if (matching.length > 0 && !matching.some((c) => c.name === selectedComponentName)) {
      handleSelectComponent(matching[0]!)
    }
  }



  // Handle Search input change: auto-select first result if current component is filtered out
  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    if (!query.trim()) return
    const q = query.toLowerCase()
    const matching = components.filter((comp) => {
      const matchScope =
        selectedScope === 'all' ||
        (selectedScope === 'core' && (comp.namespace === 'core' || !comp.namespace)) ||
        (selectedScope === 'extended' && comp.namespace === 'extended')
      const matchCat = selectedCategory === 'all' || comp.category === selectedCategory
      const matchSearch =
        comp.name.toLowerCase().includes(q) ||
        comp.category.toLowerCase().includes(q) ||
        comp.description?.toLowerCase().includes(q)
      return matchScope && matchCat && matchSearch
    })

    if (matching.length > 0 && !matching.some((c) => c.name === selectedComponentName)) {
      handleSelectComponent(matching[0]!)
    }
  }

  // Handle Save Dimensions
  const handleSaveDimensions = async () => {
    setIsSaving(true)
    setSaveSuccess(false)

    try {
      const updatedDimensions = {
        ...(currentComponent.dimensions || {}),
        [activeSize]: {
          ...(currentComponent.dimensions?.[activeSize] || {}),
          height: toCssUnit(editDimensions.height, '36px'),
          paddingX: toCssUnit(editDimensions.paddingX, '16px'),
          paddingY: toCssUnit(editDimensions.paddingY, '8px'),
          borderRadius: toCssUnit(editDimensions.borderRadius, '8px'),
          fontSize: toCssUnit(editDimensions.fontSize, '14px'),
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
        setRegenMessage(`Regenerated in ${data.latencyMs}ms`)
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
  const handleCopyCode = (format: 'react' | 'html' | 'css' | 'types' = codeLanguageTab) => {
    let code = ''
    if (format === 'react') {
      code =
        currentComponent.codeOutput?.react ||
        `// React Component: ${currentComponent.name}\nexport function ${currentComponent.name}() {\n  return <div className="${currentComponent.codeOutput?.tailwind || ''}">{/* ... */}</div>;\n}`
    } else if (format === 'html') {
      code =
        currentComponent.codeOutput?.html ||
        `<!-- ${currentComponent.name} Semantic HTML5 Markup -->\n<div class="${currentComponent.name.toLowerCase()}">\n  <!-- Content -->\n</div>`
    } else if (format === 'css') {
      code =
        currentComponent.codeOutput?.css ||
        `/* ${currentComponent.name} CSS Stylesheet */\n.${currentComponent.name.toLowerCase()} {\n  display: inline-flex;\n  align-items: center;\n  border-radius: var(--radius-md);\n}`
    } else if (format === 'types') {
      code =
        currentComponent.codeOutput?.types ||
        `export interface ${currentComponent.name}Props {\n  variant?: string;\n  disabled?: boolean;\n}`
    }
    navigator.clipboard?.writeText(code).catch(() => {})
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

function toCssUnit(val: string | number | undefined, fallback: string): string {
  if (val === undefined || val === null || val === '') return fallback
  const s = String(val).trim()
  if (/^-?\d+(?:\.\d+)?$/.test(s)) {
    return `${s}px`
  }
  return s
}

  // Dynamic preview styling
  const previewStyles = useMemo(() => {
    const sizeDim = currentComponent.dimensions?.[activeSize] || {}
    const isCard = currentComponent.name === 'Card'
    const isMultiline = currentComponent.name === 'Alert' || currentComponent.name === 'Textarea'
    const defaultH = isCard ? '144px' : '36px'
    const defaultPY = isCard ? '16px' : '8px'
    const defaultBR = isCard ? '12px' : '8px'
    const h = isMultiline ? 'auto' : (editDimensions.height || sizeDim.height || defaultH)
    const px = editDimensions.paddingX || sizeDim.paddingX || '16px'
    const py = editDimensions.paddingY || sizeDim.paddingY || defaultPY
    const isSearchInput = currentComponent.name === 'SearchInput'
    const isUnderlineInput = currentComponent.name === 'Input' && activeVariant.toLowerCase().includes('underline')
    const br = isUnderlineInput ? '0px' : (editDimensions.borderRadius || sizeDim.borderRadius || defaultBR)
    const fs = editDimensions.fontSize || sizeDim.fontSize || '14px'

    return {
      height: isMultiline ? 'auto' : toCssUnit(h, defaultH),
      minHeight: isCard ? '144px' : undefined,
      paddingLeft: isSearchInput ? '40px' : toCssUnit(px, '16px'),
      paddingRight: toCssUnit(px, '16px'),
      paddingTop: toCssUnit(py, defaultPY),
      paddingBottom: toCssUnit(py, defaultPY),
      borderRadius: isUnderlineInput ? '0px' : toCssUnit(br, defaultBR),
      fontSize: toCssUnit(fs, '14px'),
    }
  }, [currentComponent, activeSize, activeVariant, editDimensions])

  // Component categories count map
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 }
    for (const c of components) {
      if (c.category === 'navigation' && (c.name === 'Sidebar' || c.name === 'Navbar')) {
        continue
      }
      counts.all = (counts.all || 0) + 1
      counts[c.category] = (counts[c.category] || 0) + 1
    }
    return counts
  }, [components])

  return (
    <div className="w-full max-w-full pb-16 space-y-6 overflow-x-hidden">
      {/* Studio Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Component Studio & Live Playground
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {components.length} canonical components across Actions, Forms, and Feedback. Inspect React and HTML/CSS code, tune dimensions inline, test states, and copy production code.
          </p>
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
                onClick={() => handleCategoryChange(cat.id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${isSelected
                    ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
                    : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`inline-flex items-center justify-center min-w-[18px] px-1.5 py-0.5 rounded-full text-[10px] font-medium ${isSelected ? 'bg-[var(--action-primary-foreground)]/20 text-[var(--action-primary-foreground)]' : 'bg-[var(--surface-tertiary)] text-[var(--text-tertiary)]'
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
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Filter components..."
            className="pl-8 text-xs h-8"
          />
        </div>
      </div>

      {/* 2-Panel Studio Layout matching Design System Specs & Component Inspection View */}
      <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
        {/* ============================================================
            PANEL 1: Component Inventory Sidebar
            ============================================================ */}
        <div className="w-full lg:w-80 xl:w-84 shrink-0 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Component Inventory ({filteredComponents.length})
            </span>
          </div>

          <div className="max-h-[calc(100vh-220px)] overflow-y-auto space-y-2 pr-1 rounded-xl border border-[var(--border-default)] p-2 bg-[var(--surface-primary)]">
            {filteredComponents.map((comp) => {
              const isSelected = comp.name === currentComponent.name
              return (
                <button
                  key={comp.name}
                  type="button"
                  onClick={() => handleSelectComponent(comp)}
                  className={`w-full text-left rounded-xl p-3.5 transition-all cursor-pointer border ${
                    isSelected
                      ? 'border-[var(--action-primary)] bg-[var(--surface-secondary)] ring-1 ring-[var(--action-primary)]/20'
                      : 'border-[var(--border-default)] bg-[var(--surface-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm text-[var(--text-primary)]">
                      {comp.name}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-tertiary)] text-[var(--text-secondary)] font-normal capitalize">
                      {comp.category}
                    </span>
                  </div>
                  <p className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                    {comp.description}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-xs text-[var(--text-tertiary)]">
                    <div className="flex items-center gap-1.5">
                      <span>{comp.variants.length} variants</span>
                    </div>
                    {comp.lifecycle?.reactStatus === 'not-implemented' ? (
                      <span className="text-amber-500 font-medium text-[11px]">Spec Only</span>
                    ) : comp.lifecycle?.reactStatus === 'implemented' ? (
                      <span className="text-cyan-500 font-medium text-[11px]">Implemented</span>
                    ) : (
                      <span className="text-emerald-500 font-medium text-[11px]">Production</span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* ============================================================
            PANEL 2: Main Inspection & Testing Canvas
            ============================================================ */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Component Header */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {currentComponent.name}
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] font-normal capitalize">
                {currentComponent.category}
              </span>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              {currentComponent.description}
            </p>
          </div>

          {/* Variants Section with Single Dynamic Preview Canvas */}
          <div className="space-y-4">
            {(() => {
              const variantsToRender = currentComponent.variants.map((v) => {
                const showcaseMatch = currentShowcase?.variants?.find(
                  (sv) => sv.id === v || sv.label.toLowerCase() === v.toLowerCase()
                )
                return {
                  id: v,
                  label: showcaseMatch?.label || capitalize(v),
                  description: showcaseMatch?.description || getVariantDescription(currentComponent.name, v),
                }
              })

              const effectiveVariant = variantsToRender.some(
                (v) => v.id === activeVariant || v.label.toLowerCase() === activeVariant.toLowerCase()
              )
                ? activeVariant
                : (variantsToRender[0]?.id || 'default')

              const activeVariantData =
                variantsToRender.find(
                  (v) => v.id === effectiveVariant || v.label.toLowerCase() === effectiveVariant.toLowerCase()
                ) || variantsToRender[0]

              const variantState =
                effectiveVariant === 'focus' ? 'focused' :
                effectiveVariant === 'error' ? 'error' :
                effectiveVariant === 'read-only' ? 'read-only' :
                'default'

              return (
                <div className="space-y-4">
                  {/* Variants Header & Tabs Toolbar */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-base font-semibold text-[var(--text-primary)]">Variants</h3>
                        <span className="text-xs px-2.5 py-0.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] font-medium">
                          {variantsToRender.length} variants
                        </span>
                      </div>
                    </div>

                    {/* Variant Tabs Bar */}
                    <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-default)] max-w-full">
                      {variantsToRender.map((v) => {
                        const isSelected =
                          effectiveVariant === v.id ||
                          effectiveVariant.toLowerCase() === v.id.toLowerCase() ||
                          effectiveVariant.toLowerCase() === v.label.toLowerCase()

                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setActiveVariant(v.id)}
                            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer shrink-0 select-none flex items-center gap-1.5 ${
                              isSelected
                                ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] font-semibold shadow-xs'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)]'
                            }`}
                          >
                            <span>{v.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Single High-Fidelity Preview Box */}
                  <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden max-w-full">
                    {/* Preview Header: Active Variant Name & Description */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-3.5 border-b border-[var(--border-default)] bg-[var(--surface-secondary)]/60 gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {activeVariantData?.label || capitalize(effectiveVariant)}
                        </span>
                        {activeVariantData?.description && (
                          <span className="text-xs text-[var(--text-secondary)] hidden md:inline">
                            • {activeVariantData.description}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                          Active: <strong className="text-emerald-500 font-semibold">{effectiveVariant}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Preview Viewport Canvas (Inverted contrast per requirement) */}
                    <div
                      data-preview-theme={previewTheme}
                      className={`preview-viewport-isolated flex items-center justify-center p-6 sm:p-10 min-h-[190px] rounded-b-xl max-w-full overflow-x-auto transition-colors border-t border-[var(--border-default)] ${
                        previewTheme === 'light'
                          ? '!bg-white !text-neutral-900 border-neutral-200'
                          : '!bg-[#09090b] !text-[#fafafa] border-neutral-800'
                      }`}
                    >
                      <RenderLiveComponent
                        name={currentComponent.name}
                        category={currentComponent.category}
                        variant={effectiveVariant}
                        size={activeSize}
                        state={variantState}
                        label={
                          customLabel ||
                          (currentComponent.name === 'Alert'
                            ? `${activeVariantData?.label || capitalize(effectiveVariant)} Notification`
                            : currentComponent.name === 'Input'
                            ? 'Input value'
                            : currentComponent.name === 'SearchInput'
                            ? 'Search components, tokens...'
                            : currentComponent.name === 'Textarea'
                            ? 'Enter description...'
                            : currentComponent.name === 'IconButton'
                            ? (effectiveVariant === 'danger' ? 'Delete Item' : 'Generate System')
                            : currentComponent.name === 'Switch'
                            ? (effectiveVariant.toLowerCase() === 'enabled' ? 'Enabled' : 'Disabled')
                            : currentComponent.name === 'RadioGroup'
                            ? (effectiveVariant.toLowerCase() === 'selected' ? 'Selected Radio' : 'Default Radio')
                            : currentComponent.name)
                        }
                        hasIcon={hasIcon || effectiveVariant.includes('icon')}
                        disabled={isDisabled}
                        isLoading={isLoading}
                        style={previewStyles}
                        theme={previewTheme}
                        primaryColor={primaryColor}
                        secondaryColor={secondaryColor}
                      />
                    </div>
                  </div>
                </div>
              )
            })()}
          </div>

          {/* Component Engineering & Inspection Tabs (Preserved Tools) */}
          <Card className="border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden">
            <CardHeader className="border-b border-[var(--border-default)] bg-[var(--surface-secondary)]/60 pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle className="text-sm font-semibold text-[var(--text-primary)]">
                    Component Engineering & Specifications
                  </CardTitle>
                  <CardDescription className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Inspect production React, HTML, and CSS code, and tune 4-way geometry inline.
                  </CardDescription>
                </div>

                <div className="flex rounded-lg border border-[var(--border-default)] bg-[var(--surface-secondary)] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setInspectorTab('code')}
                    className={`rounded px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                      inspectorTab === 'code'
                        ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Code & Types
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorTab('dimensions')}
                    className={`rounded px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                      inspectorTab === 'dimensions'
                        ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Geometry
                  </button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4">
              {/* TAB 1: CODE OUTPUT WITH FORMAT SWITCHER */}
              {inspectorTab === 'code' && (
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="inline-flex rounded-lg border border-[var(--border-default)] bg-[var(--surface-secondary)] p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setCodeLanguageTab('react')}
                        className={`rounded px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                          codeLanguageTab === 'react'
                            ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs font-semibold'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        React (Next.js)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeLanguageTab('html')}
                        className={`rounded px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                          codeLanguageTab === 'html'
                            ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs font-semibold'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        HTML5
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeLanguageTab('css')}
                        className={`rounded px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                          codeLanguageTab === 'css'
                            ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs font-semibold'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        CSS Tokens
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeLanguageTab('types')}
                        className={`rounded px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                          codeLanguageTab === 'types'
                            ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs font-semibold'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        TypeScript
                      </button>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyCode(codeLanguageTab)}
                      className="h-7 px-2.5 text-xs gap-1 border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
                    >
                      {copiedCode ? (
                        <>
                          <Check size={12} className="text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copy {codeLanguageTab === 'react' ? 'React' : codeLanguageTab === 'html' ? 'HTML' : codeLanguageTab === 'css' ? 'CSS' : 'Types'}</span>
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-[11px] font-mono text-neutral-100 overflow-x-auto max-h-[300px]">
                    <pre className="overflow-x-auto whitespace-pre font-mono block w-full">
                      <code className="block whitespace-pre">
                        {codeLanguageTab === 'react' &&
                          (currentComponent.codeOutput?.react ||
                            `export function ${currentComponent.name}({ variant = 'default', size = 'md', ...props }) {\n  return <div className="${currentComponent.codeOutput?.tailwind || ''}" {...props} />;\n}`)}
                        {codeLanguageTab === 'html' &&
                          (currentComponent.codeOutput?.html ||
                            `<!-- ${currentComponent.name} Semantic HTML5 Markup -->\n<div class="ds-${currentComponent.name.toLowerCase()} ds-${currentComponent.name.toLowerCase()}--${activeVariant}">\n  <span>${currentComponent.name}</span>\n</div>`)}
                        {codeLanguageTab === 'css' &&
                          (currentComponent.codeOutput?.css ||
                            `/* ${currentComponent.name} CSS Stylesheet */\n.ds-${currentComponent.name.toLowerCase()} {\n  display: inline-flex;\n  align-items: center;\n  border-radius: var(--radius-md);\n  background: var(--surface-primary);\n}`)}
                        {codeLanguageTab === 'types' &&
                          (currentComponent.codeOutput?.types ||
                            `export interface ${currentComponent.name}Props {\n  variant?: '${currentComponent.variants.join("' | '")}';\n  disabled?: boolean;\n}`)}
                      </code>
                    </pre>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[var(--text-tertiary)] pt-1 border-t border-[var(--border-default)]">
                    <span>
                      {codeLanguageTab === 'react' && 'Production Next.js / React 19 JSX component with ARIA accessibility'}
                      {codeLanguageTab === 'html' && 'Semantic HTML5 markup with BEM class architecture'}
                      {codeLanguageTab === 'css' && 'Scoped CSS stylesheet bound to semantic design tokens'}
                      {codeLanguageTab === 'types' && 'Authoritative TypeScript interface with variant union types'}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-secondary)]">spec/components/{currentComponent.name}.json</span>
                  </div>
                </div>
              )}

              {/* TAB 2: GEOMETRY & DIMENSIONS INLINE EDITOR */}
              {inspectorTab === 'dimensions' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold tracking-wider text-[var(--text-primary)] block">
                        Inline Geometry Editor
                      </span>
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        Tuning size &apos;{activeSize}&apos; in real-time
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="space-y-1">
                      <Label htmlFor="dim-height" className="text-xs text-[var(--text-secondary)]">
                        Height / Min-Height
                      </Label>
                      <NumberInput
                        id="dim-height"
                        value={editDimensions.height}
                        onChange={(val) =>
                          setEditDimensions({ ...editDimensions, height: val })
                        }
                        step={2}
                        unit="px"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="dim-px" className="text-xs text-[var(--text-secondary)]">
                        Padding X
                      </Label>
                      <NumberInput
                        id="dim-px"
                        value={editDimensions.paddingX}
                        onChange={(val) =>
                          setEditDimensions({ ...editDimensions, paddingX: val })
                        }
                        step={2}
                        unit="px"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="dim-py" className="text-xs text-[var(--text-secondary)]">
                        Padding Y
                      </Label>
                      <NumberInput
                        id="dim-py"
                        value={editDimensions.paddingY}
                        onChange={(val) =>
                          setEditDimensions({ ...editDimensions, paddingY: val })
                        }
                        step={2}
                        unit="px"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="dim-radius" className="text-xs text-[var(--text-secondary)]">
                        Border Radius
                      </Label>
                      <NumberInput
                        id="dim-radius"
                        value={editDimensions.borderRadius}
                        onChange={(val) =>
                          setEditDimensions({ ...editDimensions, borderRadius: val })
                        }
                        step={1}
                        unit="px"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="dim-fs" className="text-xs text-[var(--text-secondary)]">
                        Font Size
                      </Label>
                      <NumberInput
                        id="dim-fs"
                        value={editDimensions.fontSize}
                        onChange={(val) =>
                          setEditDimensions({ ...editDimensions, fontSize: val })
                        }
                        step={1}
                        unit="px"
                      />
                    </div>

                    <div className="flex items-end">
                      <Button
                        type="button"
                        onClick={handleSaveDimensions}
                        disabled={isSaving}
                        className="w-full h-9 text-xs gap-1.5"
                      >
                        {isSaving ? (
                          <>
                            <Loader2 size={13} className="animate-spin" />
                            <span>Persisting Changes...</span>
                          </>
                        ) : saveSuccess ? (
                          <>
                            <Check size={13} className="text-emerald-500" />
                            <span>Saved Changes!</span>
                          </>
                        ) : (
                          <>
                            <Save size={13} />
                            <span>Save Changes</span>
                          </>
                        )}
                      </Button>
                    </div>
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
  primaryColor = 'var(--action-primary, #635bff)',
  secondaryColor = 'var(--action-secondary, #06b6d4)',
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
  primaryColor?: string
  secondaryColor?: string
}) {
  const isDark = theme === 'dark'

  if (isComponentRegistered(name)) {
    return (
      <ComponentRenderer
        name={name}
        variant={variant}
        size={size}
        state={state}
        label={label}
        hasIcon={hasIcon}
        disabled={disabled}
        isLoading={isLoading}
        theme={theme}
        style={style}
      />
    )
  }

  // Use CSS variables for brand colors — these already reflect the generated design system
  const brandPrimary = primaryColor.startsWith('#') ? primaryColor : 'var(--action-primary, #635bff)'
  const brandSecondary = secondaryColor.startsWith('#') ? secondaryColor : 'var(--action-secondary, #06b6d4)'

  switch (name) {
    case 'Button': {
      // Primary variant uses brand color via inline style
      const isPrimary = variant === 'primary' || (!variant || variant === '')
      let variantClasses = 'text-white border border-transparent'
      let variantStyle: React.CSSProperties = isPrimary ? { backgroundColor: brandPrimary } : {}

      if (variant === 'secondary') {
        variantClasses = 'bg-neutral-100 text-neutral-900 border border-neutral-300 hover:bg-neutral-200'
        variantStyle = {}
      }
      if (variant === 'outline') {
        variantClasses = 'bg-transparent text-neutral-900 hover:bg-neutral-100'
        variantStyle = { border: `1.5px solid ${brandPrimary}`, color: brandPrimary }
      }
      if (variant === 'ghost') {
        variantClasses = 'bg-transparent text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 border border-transparent'
        variantStyle = { color: brandPrimary }
      }
      if (variant === 'danger') {
        variantClasses = 'bg-red-600 text-white hover:bg-red-700 border border-transparent'
        variantStyle = {}
      }

      if (isDark) {
        if (isPrimary) {
          variantClasses = 'text-white border border-transparent'
          variantStyle = { backgroundColor: brandPrimary }
        }
        if (variant === 'secondary') {
          variantClasses = 'bg-neutral-800 text-neutral-100 border border-neutral-700 hover:bg-neutral-700'
          variantStyle = {}
        }
        if (variant === 'outline') {
          variantClasses = 'bg-transparent hover:bg-neutral-800'
          variantStyle = { border: `1.5px solid ${brandPrimary}`, color: brandPrimary }
        }
        if (variant === 'ghost') {
          variantClasses = 'bg-transparent hover:bg-neutral-800 border border-transparent'
          variantStyle = { color: brandPrimary }
        }
        if (variant === 'danger') {
          variantClasses = 'bg-red-600 text-white hover:bg-red-700 border border-transparent'
          variantStyle = {}
        }
      }

      return (
        <button
          type="button"
          disabled={disabled}
          style={{
            ...style,
            ...variantStyle,
            borderRadius: style.borderRadius || '6px',
          }}
          className={`inline-flex items-center justify-center font-medium transition-all shadow-xs cursor-pointer select-none px-4 py-2 ${variantClasses} ${
            disabled ? 'opacity-50 pointer-events-none' : ''
          }`}
        >
          {isLoading && <Loader2 size={14} className="animate-spin mr-1.5" />}
          <span>{label || 'Button'}</span>
        </button>
      )
    }

    case 'IconButton': {
      const isPrimary = variant === 'primary' || (!variant || variant === 'default')
      let variantClasses = 'border border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-100'
      let variantStyle: React.CSSProperties = {}

      if (isPrimary) {
        variantClasses = 'text-white border-transparent'
        variantStyle = { backgroundColor: brandPrimary }
      }
      if (variant === 'secondary') {
        variantClasses = isDark ? 'border-neutral-700 bg-neutral-800 text-neutral-100 hover:bg-neutral-700' : 'border-neutral-300 bg-neutral-100 text-neutral-900 hover:bg-neutral-200'
      }
      if (variant === 'outline') {
        variantClasses = isDark ? 'border-neutral-700 bg-transparent text-neutral-100 hover:bg-neutral-800' : 'border-neutral-300 bg-transparent text-neutral-900 hover:bg-neutral-100'
      }
      if (variant === 'ghost') {
        variantClasses = isDark ? 'border-transparent bg-transparent text-neutral-300 hover:bg-neutral-800' : 'border-transparent bg-transparent text-neutral-700 hover:bg-neutral-100'
      }

      return (
        <button
          type="button"
          disabled={disabled}
          style={{
            ...style,
            ...variantStyle,
            borderRadius: style.borderRadius || '6px',
          }}
          className={`inline-flex items-center justify-center gap-2 font-medium transition-all shadow-xs cursor-pointer select-none px-3.5 py-2 ${variantClasses} ${
            disabled ? 'opacity-50 pointer-events-none' : ''
          }`}
        >
          {isLoading ? (
            <Loader2 size={14} className="animate-spin shrink-0" />
          ) : (
            <Sparkles size={14} className="shrink-0 opacity-80" />
          )}
          <span>{label || 'Generate'}</span>
        </button>
      )
    }

    case 'ButtonGroup': {
      const isSegmented = variant === 'segmented'
      return (
        <div
          className={`inline-flex shadow-xs ${
            isSegmented
              ? `p-1 rounded-full gap-1 ${isDark ? 'bg-neutral-800' : 'bg-neutral-200'}`
              : '-space-x-px rounded-[2px]'
          }`}
          role="group"
          style={{ borderRadius: isSegmented ? '9999px' : style.borderRadius }}
        >
          <button
            type="button"
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${
              isSegmented
                ? `rounded-full shadow-xs ${isDark ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-900'}`
                : `border ${isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'}`
            }`}
            style={{ borderRadius: isSegmented ? '9999px' : undefined }}
          >
            Left
          </button>
          <button
            type="button"
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${
              isSegmented
                ? `rounded-full ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-neutral-900'}`
                : `border ${isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'}`
            }`}
            style={{ borderRadius: isSegmented ? '9999px' : undefined }}
          >
            Center
          </button>
          <button
            type="button"
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${
              isSegmented
                ? `rounded-full ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-neutral-900'}`
                : `border ${isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'}`
            }`}
            style={{ borderRadius: isSegmented ? '9999px' : undefined }}
          >
            Right
          </button>
        </div>
      )
    }

    case 'Input': {
      const isError = variant === 'error' || state === 'error'
      const isDisabledState = disabled || variant === 'disabled' || state === 'disabled'
      const isUnderline = variant === 'underline' || variant.toLowerCase().includes('underline')
      let inputClasses = isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-100' : 'border border-neutral-200 bg-white text-neutral-900'
      if (variant === 'filled') {
        inputClasses = isDark ? 'border-transparent bg-neutral-800 text-neutral-100' : 'border-transparent bg-neutral-100 text-neutral-900'
      }
      if (isError) {
        inputClasses = isDark ? 'border-red-500 bg-red-950/30 text-red-200' : 'border-red-500 bg-red-50 text-red-900'
      }

      return (
        <div className="w-full min-w-[350px] max-w-md space-y-1.5 text-left">
          <label className={`text-xs font-medium block ${isDark ? 'text-neutral-200' : 'text-neutral-700'}`}>
            {label || 'Input Field'}
          </label>
          <input
            type="text"
            disabled={isDisabledState}
            placeholder="Enter value..."
            defaultValue={isError ? 'Invalid input value' : ''}
            style={{
              ...style,
              borderRadius: isUnderline ? '0px' : (style.borderRadius || '6px'),
            }}
            className={`w-full min-w-[350px] text-xs transition-colors focus:outline-none ${
              isUnderline
                ? 'px-0 py-2 border-t-0 border-l-0 border-r-0 border-b-2 rounded-none bg-transparent shadow-none focus:border-b-[var(--action-primary)] focus:ring-0 ring-0'
                : `px-3 py-2 rounded-[var(--radius-md)] focus:border-[var(--action-primary)] ${inputClasses}`
            } ${
              isDisabledState ? 'opacity-50 pointer-events-none cursor-not-allowed' : ''
            }`}
          />
        </div>
      )
    }

    case 'Textarea': {
      const isError = variant === 'error' || state === 'error'
      const isDisabledState = disabled || variant === 'disabled' || state === 'disabled'
      let textareaClasses = isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-100' : 'border border-neutral-200 bg-white text-neutral-900'
      if (variant === 'filled') {
        textareaClasses = isDark ? 'border-transparent bg-neutral-800 text-neutral-100' : 'border-transparent bg-neutral-100 text-neutral-900'
      }
      if (isError) {
        textareaClasses = isDark ? 'border-red-500 bg-red-950/30 text-red-200' : 'border-red-500 bg-red-50 text-red-900'
      }

      return (
        <div className="w-full min-w-[350px] max-w-md space-y-1.5 text-left">
          <label className={`text-xs font-medium block ${isDark ? 'text-neutral-200' : 'text-neutral-700'}`}>
            {label || 'Description'}
          </label>
          <textarea
            rows={4}
            disabled={isDisabledState}
            placeholder="Write your description here..."
            defaultValue={isError ? 'Character limit exceeded (maximum 250 characters).' : ''}
            style={{ borderRadius: style.borderRadius || '8px', fontSize: style.fontSize || '12px' }}
            className={`w-full min-w-[350px] p-3 text-xs focus:outline-none focus:border-[var(--action-primary)] ${textareaClasses} ${
              isDisabledState ? 'opacity-50 pointer-events-none cursor-not-allowed' : ''
            }`}
          />
        </div>
      )
    }

    case 'Badge': {
      let badgeStyle = 'bg-neutral-100 text-neutral-800 border-neutral-200'
      let BadgeIcon: React.ReactNode = <Info size={12} className="shrink-0" />
      let customInlineStyle: React.CSSProperties = {}

      if (variant === 'brand' || variant === 'primary') {
        badgeStyle = isDark ? 'text-white border-transparent' : 'text-white border-transparent'
        customInlineStyle = { backgroundColor: brandPrimary }
        BadgeIcon = <Sparkles size={12} className="shrink-0" />
      } else if (variant === 'secondary') {
        badgeStyle = isDark ? 'bg-cyan-950/60 text-cyan-300 border-cyan-800' : 'bg-cyan-50 text-cyan-800 border-cyan-200'
        BadgeIcon = <Sparkles size={12} className="shrink-0 text-cyan-500" />
      } else if (variant === 'outline') {
        badgeStyle = isDark ? 'bg-transparent text-neutral-200 border-neutral-700' : 'bg-transparent text-neutral-700 border-neutral-300'
        BadgeIcon = <Info size={12} className="shrink-0 text-neutral-400" />
      } else if (variant === 'success') {
        badgeStyle = isDark ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
        BadgeIcon = <CheckCircle2 size={12} className="shrink-0 text-emerald-500" />
      } else if (variant === 'warning') {
        badgeStyle = isDark ? 'bg-amber-950 text-amber-300 border-amber-800' : 'bg-amber-50 text-amber-700 border-amber-200'
        BadgeIcon = <AlertTriangle size={12} className="shrink-0 text-amber-500" />
      } else if (variant === 'danger') {
        badgeStyle = isDark ? 'bg-red-950 text-red-300 border-red-800' : 'bg-red-50 text-red-700 border-red-200'
        BadgeIcon = <XCircle size={12} className="shrink-0 text-red-500" />
      } else if (isDark) {
        badgeStyle = 'bg-neutral-800 text-neutral-100 border-neutral-700'
        BadgeIcon = <Info size={12} className="shrink-0 text-neutral-400" />
      }

      return (
        <span
          style={{
            paddingLeft: style.paddingLeft || '8px',
            paddingRight: style.paddingRight || '8px',
            paddingTop: style.paddingTop || '3px',
            paddingBottom: style.paddingBottom || '3px',
            borderRadius: style.borderRadius || '9999px',
            fontSize: style.fontSize || '11px',
            ...customInlineStyle,
          }}
          className={`inline-flex items-center gap-1.5 border font-medium ${badgeStyle}`}
        >
          {hasIcon && BadgeIcon}
          <span>{label}</span>
        </span>
      )
    }

    case 'Alert': {
      const isSuccess = variant === 'success'
      const isWarning = variant === 'warning'
      const isError = variant === 'error' || variant === 'danger'

      let alertClasses = isDark ? 'border-blue-900 bg-blue-950/60 text-blue-200' : 'border-blue-200 bg-blue-50 text-blue-900'
      let AlertIcon = Info
      let iconColor = 'text-blue-500'
      let alertTitle = 'Information'
      let alertMsg = 'System update scheduled for 02:00 UTC tonight.'

      if (isSuccess) {
        alertClasses = isDark ? 'border-emerald-900 bg-emerald-950/60 text-emerald-200' : 'border-emerald-200 bg-emerald-50 text-emerald-900'
        AlertIcon = CheckCircle2
        iconColor = 'text-emerald-500'
        alertTitle = 'Success'
        alertMsg = 'Changes saved successfully to production environment.'
      } else if (isWarning) {
        alertClasses = isDark ? 'border-amber-900 bg-amber-950/60 text-amber-200' : 'border-amber-200 bg-amber-50 text-amber-900'
        AlertIcon = AlertTriangle
        iconColor = 'text-amber-500'
        alertTitle = 'Warning'
        alertMsg = 'Please review your configuration settings before proceeding.'
      } else if (isError) {
        alertClasses = isDark ? 'border-red-900 bg-red-950/60 text-red-200' : 'border-red-200 bg-red-50 text-red-900'
        AlertIcon = XCircle
        iconColor = 'text-red-500'
        alertTitle = 'Error'
        alertMsg = 'Action failed: Unable to connect to canonical server.'
      }

      return (
        <div
          style={{ borderRadius: style.borderRadius || '8px', fontSize: style.fontSize || '12px' }}
          className={`flex items-start gap-3 border p-4 w-full min-w-[350px] max-w-md shadow-xs ${alertClasses}`}
        >
          <AlertIcon size={16} className={`mt-0.5 shrink-0 ${iconColor}`} />
          <div className="space-y-0.5 text-left text-xs">
            <span className="font-semibold block">{alertTitle}: {label || 'Contextual Notice'}</span>
            <p className="opacity-80">
              {alertMsg}
            </p>
          </div>
        </div>
      )
    }

    case 'Toaster':
    case 'Toast': {
      let ToastIcon = Info
      let iconColor = 'text-blue-500'
      let accentBorder = `4px solid ${brandPrimary}`

      if (variant === 'success') {
        accentBorder = '4px solid #10b981'
        ToastIcon = CheckCircle2
        iconColor = 'text-emerald-500'
      } else if (variant === 'warning') {
        accentBorder = '4px solid #f59e0b'
        ToastIcon = AlertTriangle
        iconColor = 'text-amber-500'
      } else if (variant === 'danger' || variant === 'error') {
        accentBorder = '4px solid #ef4444'
        ToastIcon = XCircle
        iconColor = 'text-red-500'
      } else if (variant === 'action') {
        accentBorder = `4px solid ${brandPrimary}`
        ToastIcon = Sparkles
        iconColor = 'text-indigo-400'
      }

      return (
        <div className="relative w-full max-w-sm">
          {variant === 'stack' && (
            <div
              className={`absolute -top-1.5 left-2 right-2 h-4 rounded-t-lg opacity-40 border ${
                isDark ? 'bg-neutral-800 border-neutral-700' : 'bg-neutral-100 border-neutral-300'
              }`}
            />
          )}
          <div
            style={{
              borderRadius: style.borderRadius || '8px',
              borderLeft: accentBorder,
            }}
            className={`relative flex items-start gap-3 p-3.5 shadow-lg text-xs text-left border ${
              isDark ? 'bg-neutral-900 text-neutral-100 border-neutral-800' : 'bg-white text-neutral-900 border-neutral-200'
            }`}
          >
            <ToastIcon size={16} className={`shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0 pr-1">
              <p className="font-semibold text-xs leading-tight">{label}</p>
              <p className={`mt-0.5 text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                {variant === 'success'
                  ? 'Changes were saved successfully.'
                  : variant === 'warning'
                  ? 'Network latency is above standard threshold.'
                  : variant === 'danger'
                  ? 'Failed to sync with upstream repository.'
                  : 'System notification with contextual details.'}
              </p>
              {variant === 'action' && (
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    className="font-semibold text-[11px] underline cursor-pointer"
                    style={{ color: brandPrimary }}
                  >
                    Undo action
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              className={`shrink-0 p-0.5 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer ${
                isDark ? 'text-neutral-400' : 'text-neutral-500'
              }`}
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )
    }

    case 'Card': {
      const v = (variant || '').toLowerCase()
      const cardVariant = v.includes('fill') ? 'filled' : v.includes('outline') ? 'outlined' : 'elevated'
      const sampleText = label || (cardVariant === 'filled' ? 'Filled' : cardVariant === 'outlined' ? 'Outlined' : 'Elevated')
      const cardHeight = style?.height && style.height !== '36px' ? style.height : '144px'

      let cardClasses = 'bg-white text-neutral-900 border border-neutral-200 shadow-md'
      if (cardVariant === 'filled') {
        cardClasses = isDark ? 'bg-neutral-800 text-neutral-100 border-0' : 'bg-neutral-100 text-neutral-900 border-0'
      } else if (cardVariant === 'outlined') {
        cardClasses = isDark ? 'bg-transparent text-neutral-100 border border-neutral-700' : 'bg-transparent text-neutral-900 border border-neutral-300'
      } else if (isDark) {
        cardClasses = 'bg-neutral-900 text-neutral-100 border border-neutral-800 shadow-xl'
      }

      return (
        <div
          style={{
            ...style,
            height: cardHeight,
            minHeight: '144px',
            borderRadius: style.borderRadius || '12px',
          }}
          className={`w-64 min-w-[240px] max-w-xs p-4 flex flex-col justify-between transition-all select-none ${cardClasses}`}
        >
          <div className="flex justify-end w-full">
            <button
              type="button"
              aria-label="More options"
              className={`p-1 rounded-full transition-colors cursor-pointer ${
                isDark ? 'text-neutral-400 hover:bg-neutral-800' : 'text-neutral-500 hover:bg-neutral-200/60'
              }`}
            >
              <MoreVertical size={18} />
            </button>
          </div>
          <div className="text-sm font-medium leading-tight text-neutral-900">
            {sampleText}
          </div>
        </div>
      )
    }

    case 'StatCard': {
      const isTrend = variant === 'trend'
      return (
        <div
          style={{
            borderRadius: style.borderRadius,
            fontSize: style.fontSize,
          }}
          className={`w-full max-w-sm text-left border p-5 shadow-xs transition-all ${
            isDark
              ? 'border-neutral-800 bg-neutral-900 text-neutral-100'
              : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
              {label || 'Total Revenue'}
            </span>
            <TrendingUp size={16} className={isTrend ? 'text-emerald-500' : (isDark ? 'text-neutral-400' : 'text-neutral-500')} />
          </div>
          <div className="my-2">
            <span className={`text-3xl font-bold font-mono tracking-tight ${isDark ? 'text-white' : 'text-neutral-900'}`}>$84,230</span>
          </div>
          {isTrend ? (
            <div className="flex items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold font-mono bg-emerald-500/15 text-emerald-500 border border-emerald-500/20">
                <TrendingUp size={12} />
                +12.4%
              </span>
              <span className={`text-[11px] font-medium ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>vs last cycle</span>
            </div>
          ) : (
            <div className="space-y-1.5 pt-1">
              <div className={`flex items-center justify-between text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                <span>Monthly Target: $100k</span>
                <span className="font-mono font-medium">84.2%</span>
              </div>
              <div className={`h-1.5 w-full overflow-hidden rounded-full ${isDark ? 'bg-neutral-800' : 'bg-neutral-200'}`}>
                <div
                  className={`h-full rounded-full transition-all duration-300 ${isDark ? 'bg-white' : 'bg-neutral-900'}`}
                  style={{ width: '84.2%' }}
                />
              </div>
            </div>
          )}
        </div>
      )
    }

    case 'Switch': {
      const v = (variant || '').toLowerCase()
      const isEnabled = v === 'enabled' || v === 'checked'
      const switchLabel = label || (isEnabled ? 'Enabled' : 'Disabled')
      return (
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <div
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 ease-in-out ${disabled ? 'opacity-50' : ''}`}
            style={{
              backgroundColor: isEnabled ? brandPrimary : '#e4e4e7',
              borderColor: isEnabled ? brandPrimary : '#d4d4d8',
            }}
          >
            <span
              className={`${isEnabled ? 'translate-x-5 bg-white shadow-md' : 'translate-x-0.5 bg-[#71717a]'} pointer-events-none my-auto inline-block h-5 w-5 transform rounded-full ring-0 transition duration-200 ease-in-out`}
            />
          </div>
          <span className={`text-sm font-medium leading-tight ${isDark ? 'text-neutral-900' : 'text-white'}`}>
            {switchLabel}
          </span>
        </label>
      )
    }

    case 'Checkbox': {
      const v = (variant || '').toLowerCase()
      const isChecked = v === 'checked'
      const checkboxLabel = label || 'Checkbox'

      return (
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <div
            className={`flex h-5 w-5 items-center justify-center rounded-[4px] border-2 transition-colors shrink-0 ${
              isChecked
                ? 'bg-[var(--action-primary,#635bff)] border-[var(--action-primary,#635bff)] text-white'
                : isDark
                ? 'border-neutral-400 bg-transparent'
                : 'border-neutral-500 bg-transparent'
            } ${disabled ? 'opacity-50' : ''}`}
          >
            {isChecked && <CheckIcon size={14} strokeWidth={3} className="text-white" />}
          </div>
          <span className={`text-sm font-medium leading-tight ${isDark ? 'text-neutral-900' : 'text-white'}`}>
            {checkboxLabel}
          </span>
        </label>
      )
    }

    case 'RadioGroup': {
      const v = (variant || '').toLowerCase()
      const isSelected = v === 'selected'
      const radioLabel = label || (isSelected ? 'Selected Radio' : 'Default Radio')

      return (
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <div
            className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors shrink-0 ${
              isSelected
                ? 'border-[var(--action-primary,#635bff)]'
                : isDark
                ? 'border-neutral-400 bg-transparent'
                : 'border-neutral-500 bg-transparent'
            } ${disabled ? 'opacity-50' : ''}`}
          >
            {isSelected && (
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--action-primary,#635bff)]" />
            )}
          </div>
          <span className="text-sm font-medium leading-tight text-neutral-900">
            {radioLabel}
          </span>
        </label>
      )
    }

    case 'Progress': {
      const isSuccess = variant === 'success'
      const isIndeterminate = variant === 'indeterminate'
      const isStriped = variant === 'striped'
      const fillColor = isSuccess ? '#10b981' : brandPrimary
      const pct = isSuccess ? '100%' : '72%'
      return (
        <div className="w-full max-w-xs space-y-1.5 text-left">
          <div className="flex justify-between text-xs font-medium text-neutral-500">
            <span>{isIndeterminate ? 'Processing...' : label}</span>
            {!isIndeterminate && <span className="font-mono">{pct}</span>}
          </div>
          <div
            style={{ height: style.height || '8px', borderRadius: style.borderRadius }}
            className={`w-full overflow-hidden ${isDark ? 'bg-neutral-800' : 'bg-neutral-200'}`}
          >
            {isIndeterminate ? (
              <div
                className="h-full animate-pulse rounded-full"
                style={{ width: '45%', backgroundColor: brandPrimary, marginLeft: '20%' }}
              />
            ) : (
              <div
                className={`h-full transition-all ${isStriped ? 'bg-stripes' : ''}`}
                style={{
                  width: pct,
                  backgroundColor: fillColor,
                  backgroundImage: isStriped
                    ? `repeating-linear-gradient(45deg, transparent, transparent 6px, rgba(255,255,255,0.2) 6px, rgba(255,255,255,0.2) 12px)`
                    : undefined,
                }}
              />
            )}
          </div>
        </div>
      )
    }

    case 'Spinner': {
      const isPrimary = variant === 'primary'
      return (
        <div className="flex items-center gap-2">
          <Loader2
            size={24}
            className={`animate-spin ${isPrimary ? 'text-emerald-500' : isDark ? 'text-neutral-200' : 'text-neutral-900'}`}
          />
          <span className={`text-xs font-medium ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
            {label}
          </span>
        </div>
      )
    }

    case 'Avatar': {
      const v = (variant || '').toLowerCase().trim()
      if (v.includes('image')) {
        return (
          <div className="relative inline-flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=face"
              alt="User Avatar"
              className="size-10 rounded-full object-cover border border-neutral-700 shadow-xs"
            />
          </div>
        )
      }
      if (v.includes('icon')) {
        return (
          <div className={`size-10 rounded-full border flex items-center justify-center shadow-xs ${isDark ? 'bg-neutral-800 border-neutral-700 text-neutral-300' : 'bg-neutral-100 border-neutral-200 text-neutral-700'}`}>
            <User size={20} />
          </div>
        )
      }
      if (v.includes('placeholder')) {
        return (
          <div className={`size-10 rounded-full border-2 border-dashed flex items-center justify-center ${isDark ? 'border-neutral-700 bg-neutral-900/50 text-neutral-500' : 'border-neutral-300 bg-neutral-50/50 text-neutral-400'}`}>
            <User size={20} className="opacity-40" />
          </div>
        )
      }
      if (v.includes('group')) {
        return (
          <div className="flex items-center -space-x-2">
            <div className="size-8 rounded-full bg-indigo-600 border-2 border-neutral-900 flex items-center justify-center text-white text-[11px] font-bold">JD</div>
            <div className="size-8 rounded-full bg-emerald-600 border-2 border-neutral-900 flex items-center justify-center text-white text-[11px] font-bold">AM</div>
            <div className="size-8 rounded-full bg-cyan-600 border-2 border-neutral-900 flex items-center justify-center text-white text-[11px] font-bold">KL</div>
            <div className={`size-8 rounded-full border-2 border-neutral-900 flex items-center justify-center text-[10px] font-bold ${isDark ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-200 text-neutral-700'}`}>+3</div>
          </div>
        )
      }
      if (v.includes('status')) {
        return (
          <div className="relative inline-flex">
            <div
              style={{ width: '40px', height: '40px', borderRadius: '9999px' }}
              className={`flex items-center justify-center border font-bold text-xs shadow-xs ${
                isDark ? 'border-neutral-700 bg-neutral-800 text-neutral-100' : 'border-neutral-200 bg-neutral-900 text-white'
              }`}
            >
              AV
            </div>
            <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-neutral-900" />
          </div>
        )
      }
      return (
        <div
          style={{ width: '40px', height: '40px', borderRadius: '9999px' }}
          className={`flex items-center justify-center border font-bold text-xs shadow-xs ${
            isDark ? 'border-neutral-700 bg-neutral-800 text-neutral-100' : 'border-neutral-200 bg-neutral-900 text-white'
          }`}
        >
          AV
        </div>
      )
    }

    case 'Tag': {
      const isRemovable = variant === 'removable'
      return (
        <span
          style={{
            borderRadius: style.borderRadius || '4px',
            paddingLeft: style.paddingLeft || '8px',
            paddingRight: style.paddingRight || '8px',
            paddingTop: style.paddingTop || '4px',
            paddingBottom: style.paddingBottom || '4px',
          }}
          className={`inline-flex items-center gap-1.5 border text-xs font-medium ${
            isDark ? 'border-neutral-700 bg-neutral-800 text-neutral-200' : 'border-neutral-200 bg-neutral-100 text-neutral-800'
          }`}
        >
          <span>{label}</span>
          {isRemovable && (
            <button type="button" className="hover:text-red-500 cursor-pointer">
              <X size={12} />
            </button>
          )}
        </span>
      )
    }

    case 'Breadcrumb': {
      const isChevron = variant === 'chevron'
      return (
        <nav className="flex items-center gap-2 text-xs font-medium">
          <span className={`cursor-pointer ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-400 hover:text-neutral-900'}`}>Home</span>
          {isChevron ? <ChevronRight size={12} className="text-neutral-400" /> : <span className="text-neutral-400">/</span>}
          <span className={`cursor-pointer ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-400 hover:text-neutral-900'}`}>Studio</span>
          {isChevron ? <ChevronRight size={12} className="text-neutral-400" /> : <span className="text-neutral-400">/</span>}
          <span className={`font-semibold ${isDark ? 'text-white' : 'text-neutral-900'}`}>{label}</span>
        </nav>
      )
    }

    case 'Pagination': {
      const isCompact = variant === 'compact'
      if (isCompact) {
        return (
          <div className="inline-flex items-center gap-2 text-xs font-medium">
            <button type="button" className={`p-1 rounded border ${isDark ? 'border-neutral-700 hover:bg-neutral-800 text-neutral-300' : 'border-neutral-200 hover:bg-neutral-100 text-neutral-700'}`}>
              <ArrowRight size={12} className="rotate-180" />
            </button>
            <span className={isDark ? 'text-neutral-400' : 'text-neutral-600'}>Page 2 of 10</span>
            <button type="button" className={`p-1 rounded border ${isDark ? 'border-neutral-700 hover:bg-neutral-800 text-neutral-300' : 'border-neutral-200 hover:bg-neutral-100 text-neutral-700'}`}>
              <ArrowRight size={12} />
            </button>
          </div>
        )
      }

      return (
        <div className="inline-flex items-center gap-1 text-xs">
          <button type="button" className={`px-2.5 py-1 rounded border font-medium ${isDark ? 'border-neutral-700 text-neutral-300' : 'border-neutral-200 text-neutral-700'}`}>1</button>
          <button type="button" className={`px-2.5 py-1 rounded font-semibold ${isDark ? 'bg-white text-neutral-900' : 'bg-neutral-900 text-white'}`}>2</button>
          <button type="button" className={`px-2.5 py-1 rounded border font-medium ${isDark ? 'border-neutral-700 text-neutral-300' : 'border-neutral-200 text-neutral-700'}`}>3</button>
          <span className="px-1 text-neutral-400">...</span>
          <button type="button" className={`px-2.5 py-1 rounded border font-medium ${isDark ? 'border-neutral-700 text-neutral-300' : 'border-neutral-200 text-neutral-700'}`}>10</button>
        </div>
      )
    }

    case 'Tabs': {
      const v = (variant || '').toLowerCase().trim()
      if (v.includes('vertical')) {
        return (
          <div
            style={{ borderRadius: style.borderRadius || '8px' }}
            className={`flex w-full max-w-md border overflow-hidden text-xs text-left ${
              isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
            }`}
          >
            {/* Vertical Tab Navigation */}
            <div className={`w-36 border-r p-2 space-y-1 ${isDark ? 'border-neutral-800 bg-neutral-950/50' : 'border-neutral-200 bg-neutral-50'}`}>
              <button
                type="button"
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded font-semibold text-white"
                style={{ backgroundColor: brandPrimary }}
              >
                <span>Overview</span>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full">3</span>
              </button>
              <button
                type="button"
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded font-medium ${
                  isDark ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                <span>Tokens</span>
              </button>
              <button
                type="button"
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded font-medium ${
                  isDark ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                <span>Anatomy</span>
              </button>
            </div>
            {/* Content panel */}
            <div className="flex-1 p-4 space-y-2">
              <span className="font-semibold text-xs block">Vertical tab navigation layout</span>
              <p className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                Active panel rendering contextual tab details with synchronized navigation state.
              </p>
            </div>
          </div>
        )
      }

      if (v.includes('pill')) {
        return (
          <div className="w-full max-w-md space-y-3">
            <div className={`inline-flex gap-1.5 p-1 rounded-full text-xs border ${isDark ? 'border-neutral-800 bg-neutral-900/60' : 'border-neutral-200 bg-neutral-100'}`}>
              <button type="button" className="px-3.5 py-1 rounded-full font-semibold shadow-xs text-white" style={{ backgroundColor: brandPrimary }}>
                Overview
              </button>
              <button type="button" className={`px-3.5 py-1 rounded-full font-medium ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-neutral-900'}`}>
                Tokens
              </button>
              <button type="button" className={`px-3.5 py-1 rounded-full font-medium ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-neutral-900'}`}>
                Anatomy
              </button>
            </div>
            <div className={`p-3 rounded-lg border text-left text-xs ${isDark ? 'border-neutral-800 bg-neutral-900/40 text-neutral-400' : 'border-neutral-200 bg-white text-neutral-600'}`}>
              Pills tab panel adhering to 4px spacing baseline.
            </div>
          </div>
        )
      }

      if (v.includes('enclosed')) {
        return (
          <div className="w-full max-w-md">
            <div className={`flex border-b text-xs ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
              <div
                className="px-4 py-2 border-t-2 border-l border-r font-semibold rounded-t -mb-px"
                style={{
                  borderTopColor: brandPrimary,
                  borderLeftColor: isDark ? '#3f3f46' : '#e4e4e7',
                  borderRightColor: isDark ? '#3f3f46' : '#e4e4e7',
                  background: isDark ? '#18181b' : '#ffffff',
                  color: isDark ? '#ffffff' : '#171717',
                }}
              >
                Overview
              </div>
              <div className={`px-4 py-2 cursor-pointer ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-neutral-900'}`}>
                Tokens
              </div>
              <div className={`px-4 py-2 cursor-pointer ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-neutral-900'}`}>
                Anatomy
              </div>
            </div>
            <div className={`p-3 border-b border-l border-r rounded-b text-left text-xs ${isDark ? 'border-neutral-800 bg-neutral-900/40 text-neutral-400' : 'border-neutral-200 bg-white text-neutral-600'}`}>
              Enclosed tab panel with framed borders.
            </div>
          </div>
        )
      }

      if (v.includes('icon')) {
        return (
          <div className="w-full max-w-md">
            <div className={`flex gap-4 border-b text-xs ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
              <div className="flex items-center gap-1.5 pb-2 border-b-2 font-semibold -mb-px cursor-pointer" style={{ borderColor: brandPrimary, color: brandPrimary }}>
                <Layers size={14} />
                <span>Overview</span>
              </div>
              <div className={`flex items-center gap-1.5 pb-2 cursor-pointer ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-neutral-900'}`}>
                <Sliders size={14} />
                <span>Tokens</span>
              </div>
              <div className={`flex items-center gap-1.5 pb-2 cursor-pointer ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-neutral-900'}`}>
                <Eye size={14} />
                <span>Anatomy</span>
              </div>
            </div>
            <div className={`p-3 text-left text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              Icon + Label segmented tab triggers with accessible semantic state.
            </div>
          </div>
        )
      }

      // default underline tabs
      return (
        <div className="w-full max-w-md">
          <div className={`flex gap-6 border-b text-xs ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
            <div className="pb-2 border-b-2 font-semibold -mb-px cursor-pointer" style={{ borderColor: brandPrimary, color: brandPrimary }}>
              Overview
            </div>
            <div className={`pb-2 cursor-pointer ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-neutral-900'}`}>
              Tokens
            </div>
            <div className={`pb-2 cursor-pointer ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-neutral-900'}`}>
              Anatomy
            </div>
          </div>
          <div className={`p-3 text-left text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
            Underline tab view with bottom active accent.
          </div>
        </div>
      )
    }

    case 'Accordion': {
      const isBordered = variant === 'bordered'
      return (
        <div className={`w-full max-w-sm text-left text-xs ${isBordered ? 'space-y-2' : `divide-y border rounded ${isDark ? 'divide-neutral-800 border-neutral-800' : 'divide-neutral-200 border-neutral-200'}`}`}>
          <div className={`p-3 ${isBordered ? (isDark ? 'border border-neutral-800 rounded-md' : 'border border-neutral-200 rounded-md') : ''}`}>
            <div className="flex items-center justify-between font-semibold cursor-pointer">
              <span>{label}</span>
              <ChevronDown size={14} className="rotate-180 transition-transform" />
            </div>
            <p className={`mt-2 text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
              Expanded disclosure panel body content explaining component specifications.
            </p>
          </div>
          <div className={`p-3 ${isBordered ? (isDark ? 'border border-neutral-800 rounded-md' : 'border border-neutral-200 rounded-md') : ''}`}>
            <div className={`flex items-center justify-between font-medium cursor-pointer ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              <span>Secondary Collapsible</span>
              <ChevronDown size={14} />
            </div>
          </div>
        </div>
      )
    }

    case 'Table': {
      const isStriped = variant === 'striped'
      const isBordered = variant === 'bordered'
      return (
        <div className={`w-full max-w-md overflow-hidden text-xs text-left ${isBordered ? `border rounded-md ${isDark ? 'border-neutral-800' : 'border-neutral-200'}` : ''}`}>
          <table className="w-full border-collapse">
            <thead>
              <tr className={`border-b text-neutral-500 font-medium ${isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-neutral-50 border-neutral-200'}`}>
                <th className={`p-2.5 font-medium ${isBordered ? `border-r ${isDark ? 'border-neutral-800' : 'border-neutral-200'}` : ''}`}>Token</th>
                <th className={`p-2.5 font-medium ${isBordered ? `border-r ${isDark ? 'border-neutral-800' : 'border-neutral-200'}` : ''}`}>Role</th>
                <th className="p-2.5 font-medium text-right">Value</th>
              </tr>
            </thead>
            <tbody>
              <tr className={`border-b ${isDark ? 'border-neutral-800' : 'border-neutral-200'} ${isStriped ? (isDark ? 'bg-neutral-900/50' : 'bg-neutral-50/50') : ''}`}>
                <td className={`p-2.5 font-mono ${isBordered ? `border-r ${isDark ? 'border-neutral-800' : 'border-neutral-200'}` : ''}`}>color.primary</td>
                <td className={`p-2.5 ${isBordered ? `border-r ${isDark ? 'border-neutral-800' : 'border-neutral-200'}` : ''}`}>Action Base</td>
                <td className="p-2.5 font-mono text-right font-medium">#121212</td>
              </tr>
              <tr>
                <td className={`p-2.5 font-mono ${isBordered ? `border-r ${isDark ? 'border-neutral-800' : 'border-neutral-200'}` : ''}`}>radius.md</td>
                <td className={`p-2.5 ${isBordered ? `border-r ${isDark ? 'border-neutral-800' : 'border-neutral-200'}` : ''}`}>Component Radius</td>
                <td className="p-2.5 font-mono text-right font-medium">8px</td>
              </tr>
            </tbody>
          </table>
        </div>
      )
    }

    case 'Dialog': {
      const isAlert = variant === 'alert'
      const isConfirm = variant === 'confirm'
      const isForm = variant === 'form'

      return (
        <div
          style={{ borderRadius: style.borderRadius || '10px' }}
          className={`w-full max-w-sm border p-5 text-left shadow-2xl space-y-3 ${
            isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          {/* Dialog Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isAlert && <AlertTriangle size={18} className="text-red-500 shrink-0" />}
              {isConfirm && <HelpCircle size={18} className="text-amber-500 shrink-0" />}
              {isForm && <Settings size={18} className="shrink-0" style={{ color: brandPrimary }} />}
              {!isAlert && !isConfirm && !isForm && <ShieldCheck size={18} className="text-emerald-500 shrink-0" />}
              <span className="font-bold text-sm">
                {isAlert ? 'Delete Resource' : isConfirm ? 'Confirm Action' : isForm ? 'Edit Settings' : label}
              </span>
            </div>
            <button
              type="button"
              className={`p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer ${
                isDark ? 'text-neutral-400' : 'text-neutral-500'
              }`}
            >
              <X size={14} />
            </button>
          </div>

          {/* Dialog Body */}
          {isForm ? (
            <div className="space-y-3 pt-1">
              <div className="space-y-1">
                <label className={`text-[11px] font-medium ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                  Workspace Title
                </label>
                <input
                  type="text"
                  defaultValue="Production Design System"
                  className={`w-full p-2 text-xs rounded border ${
                    isDark ? 'border-neutral-700 bg-neutral-950 text-neutral-100' : 'border-neutral-300 bg-white text-neutral-900'
                  }`}
                />
              </div>
              <p className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                Configures namespace tokens for production pipelines.
              </p>
            </div>
          ) : (
            <p className={`text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
              {isAlert
                ? 'This action cannot be undone. All associated tokens and component variants will be permanently removed.'
                : isConfirm
                ? 'Are you sure you want to push 29 component sets to the target Figma document?'
                : 'Modal dialog overlay isolating key user decisions with keyboard trap and accessibility compliance.'}
            </p>
          )}

          {/* Dialog Footer */}
          <div className="pt-2 flex justify-end gap-2 border-t border-neutral-100 dark:border-neutral-800">
            <Button size="sm" variant="outline">
              Cancel
            </Button>
            <button
              type="button"
              className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer transition-opacity ${
                isAlert ? 'bg-red-600 hover:bg-red-700 text-white' : 'text-white'
              }`}
              style={{ backgroundColor: isAlert ? undefined : brandPrimary }}
            >
              {isAlert ? 'Delete' : isConfirm ? 'Proceed' : isForm ? 'Save Changes' : 'Confirm'}
            </button>
          </div>
        </div>
      )
    }

    case 'Drawer': {
      const isBottom = variant === 'bottom'
      const isLeft = variant === 'left'

      if (isBottom) {
        return (
          <div
            style={{ borderRadius: `${style.borderRadius || '16px'} ${style.borderRadius || '16px'} 0 0` }}
            className={`w-full max-w-sm border-t border-l border-r p-4 text-left shadow-2xl space-y-3 ${
              isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
            }`}
          >
            {/* Drag Handle */}
            <div className="mx-auto h-1 w-10 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            <div className="flex items-center justify-between pt-1">
              <span className="font-semibold text-xs">{label} Sheet</span>
              <X size={14} className="text-neutral-400 cursor-pointer" />
            </div>
            <p className={`text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
              Bottom-anchored mobile sheet container with swipe-to-dismiss gesture support.
            </p>
            <div className="pt-2 flex justify-end gap-2">
              <Button size="sm" variant="outline">Dismiss</Button>
              <button
                type="button"
                className="px-3 py-1.5 text-xs font-semibold rounded text-white cursor-pointer"
                style={{ backgroundColor: brandPrimary }}
              >
                Done
              </button>
            </div>
          </div>
        )
      }

      // Side Drawer (Right or Left)
      return (
        <div
          style={{ borderRadius: style.borderRadius || '8px' }}
          className={`w-full max-w-xs border p-4 text-left shadow-xl space-y-3 ${
            isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2">
              <Sliders size={14} style={{ color: brandPrimary }} />
              <span className="font-semibold text-xs capitalize">{isLeft ? 'Left' : 'Right'} Drawer</span>
            </div>
            <X size={14} className="text-neutral-400 hover:text-neutral-600 cursor-pointer" />
          </div>

          <div className="space-y-2 py-1">
            <div className={`p-2.5 rounded border text-xs ${isDark ? 'border-neutral-800 bg-neutral-950/40' : 'border-neutral-200 bg-neutral-50'}`}>
              <span className="font-medium block text-[11px] text-neutral-500">Navigation Group</span>
              <span className="text-xs font-semibold">Active Selection Panel</span>
            </div>
            <p className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
              Edge-anchored off-canvas container for settings, filters, and inspector details.
            </p>
          </div>

          <div className="pt-2 flex justify-between gap-2 border-t border-neutral-100 dark:border-neutral-800">
            <Button size="sm" variant="outline">Cancel</Button>
            <button
              type="button"
              className="px-3 py-1.5 text-xs font-semibold rounded text-white cursor-pointer"
              style={{ backgroundColor: brandPrimary }}
            >
              Apply Filter
            </button>
          </div>
        </div>
      )
    }

    case 'Tooltip': {
      const isInvert = variant === 'invert'
      const isBrand = variant === 'brand' || variant === 'primary'
      const isBottom = variant === 'bottom'

      const bg = isBrand ? brandPrimary : isInvert ? (isDark ? '#ffffff' : '#ffffff') : isDark ? '#18181b' : '#0f172a'
      const fg = isBrand ? '#ffffff' : isInvert ? '#0f172a' : '#ffffff'

      return (
        <div className="flex flex-col items-center select-none">
          {/* Arrow on top if bottom-positioned */}
          {isBottom && (
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: '5px solid transparent',
                borderRight: '5px solid transparent',
                borderBottom: `5px solid ${bg}`,
              }}
            />
          )}

          {/* Tooltip Bubble */}
          <div
            style={{
              borderRadius: style.borderRadius || '5px',
              backgroundColor: bg,
              color: fg,
              fontSize: style.fontSize || '11px',
            }}
            className="px-2.5 py-1 font-medium shadow-lg whitespace-nowrap"
          >
            <span>{label}</span>
          </div>

          {/* Arrow on bottom if top-positioned */}
          {!isBottom && (
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: '5px solid transparent',
                borderRight: '5px solid transparent',
                borderTop: `5px solid ${bg}`,
              }}
            />
          )}
        </div>
      )
    }

    case 'Link': {
      let linkStyle = isDark ? 'text-blue-400 hover:underline' : 'text-blue-600 hover:underline'
      if (variant === 'subtle') linkStyle = isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-neutral-900'
      if (variant === 'underline') linkStyle = isDark ? 'underline text-white hover:text-blue-400' : 'underline text-neutral-900 hover:text-blue-600'
      return (
        <a href="#preview" className={`text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${linkStyle}`}>
          <span>{label}</span>
          <ExternalLink size={12} />
        </a>
      )
    }

    case 'Slider': {
      const isRange = variant === 'range'
      const isStepped = variant === 'stepped'

      return (
        <div className="w-full max-w-xs space-y-2 text-left">
          <div className="flex justify-between text-xs font-medium text-neutral-500">
            <span>{label}</span>
            <span className="font-mono">{isRange ? '20% – 75%' : '65%'}</span>
          </div>
          <div className="relative flex items-center h-6">
            {/* Track background */}
            <div className={`h-2 w-full rounded-full ${isDark ? 'bg-neutral-800' : 'bg-neutral-200'}`}>
              {/* Active Fill */}
              <div
                className="h-full rounded-full"
                style={{
                  marginLeft: isRange ? '20%' : '0%',
                  width: isRange ? '55%' : '65%',
                  backgroundColor: brandPrimary,
                }}
              />
            </div>

            {/* Stepped Tick Marks */}
            {isStepped && (
              <div className="absolute inset-x-0 flex justify-between px-1 pointer-events-none">
                {[0, 25, 50, 75, 100].map((tick) => (
                  <span
                    key={tick}
                    className={`h-1.5 w-1.5 rounded-full ${
                      tick <= 65 ? 'bg-white/80' : isDark ? 'bg-neutral-700' : 'bg-neutral-300'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Thumbs */}
            {isRange && (
              <div
                className="absolute -translate-x-1/2 h-4 w-4 rounded-full border-2 shadow-md cursor-pointer bg-white"
                style={{ left: '20%', borderColor: brandPrimary }}
              />
            )}
            <div
              className="absolute -translate-x-1/2 h-4 w-4 rounded-full border-2 shadow-md cursor-pointer bg-white"
              style={{ left: isRange ? '75%' : '65%', borderColor: brandPrimary }}
            />
          </div>
        </div>
      )
    }

    case 'Dropdown':
    case 'Select': {
      const isSearchable = variant === 'searchable'

      return (
        <div className="w-full max-w-xs space-y-2 text-left">
          {/* Dropdown Trigger Button */}
          <div
            style={{ borderRadius: style.borderRadius || '6px' }}
            className={`flex items-center justify-between border p-2.5 text-xs shadow-xs cursor-pointer ${
              isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-100' : 'border-neutral-300 bg-white text-neutral-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <User size={14} style={{ color: brandPrimary }} />
              <span className="font-medium">Selected Workspace</span>
            </div>
            <ChevronDown size={14} className="text-neutral-400" />
          </div>

          {/* Expanded Menu Simulation */}
          <div
            style={{ borderRadius: style.borderRadius || '8px' }}
            className={`border p-1.5 shadow-xl text-xs space-y-1 ${
              isDark ? 'border-neutral-800 bg-neutral-950 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
            }`}
          >
            {isSearchable && (
              <div className="p-1 mb-1 border-b border-neutral-100 dark:border-neutral-800">
                <div className="relative">
                  <Search size={12} className="absolute left-2 top-2 text-neutral-400" />
                  <input
                    type="text"
                    placeholder="Search options..."
                    className={`w-full pl-6 pr-2 py-1 text-[11px] rounded border ${
                      isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-neutral-50 text-neutral-900'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Option 1: Active */}
            <div
              className="flex items-center justify-between p-2 rounded cursor-pointer font-medium"
              style={{
                backgroundColor: isDark ? 'rgba(99, 91, 255, 0.15)' : 'rgba(99, 91, 255, 0.08)',
                color: brandPrimary,
              }}
            >
              <div className="flex items-center gap-2">
                <User size={13} />
                <span>Production Workspace</span>
              </div>
              <Check size={14} style={{ color: brandPrimary }} />
            </div>

            {/* Option 2 */}
            <div
              className={`flex items-center justify-between p-2 rounded cursor-pointer ${
                isDark ? 'hover:bg-neutral-900 text-neutral-300' : 'hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Settings size={13} className="text-neutral-400" />
                <span>Staging Environment</span>
              </div>
            </div>

            {/* Option 3 */}
            <div
              className={`flex items-center justify-between p-2 rounded cursor-pointer ${
                isDark ? 'hover:bg-neutral-900 text-neutral-300' : 'hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <ShieldCheck size={13} className="text-neutral-400" />
                <span>Compliance & Audit</span>
              </div>
            </div>
          </div>
        </div>
      )
    }

    case 'ChatInterface': {
      return (
        <div
          style={{ borderRadius: style.borderRadius || '10px' }}
          className={`w-full max-w-sm border overflow-hidden text-xs shadow-lg ${
            isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          {/* Header */}
          <div className={`flex items-center justify-between px-3.5 py-2.5 border-b ${isDark ? 'border-neutral-800 bg-neutral-950/60' : 'border-neutral-200 bg-neutral-50'}`}>
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-full text-white" style={{ backgroundColor: brandPrimary }}>
                <Bot size={12} />
              </div>
              <span className="font-semibold text-xs">AI Co-Designer</span>
            </div>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>

          {/* Conversation stream */}
          <div className="p-3.5 space-y-2.5 text-left">
            {/* User message */}
            <div className="flex justify-end">
              <div
                className="rounded-2xl rounded-tr-xs px-3 py-1.5 text-white max-w-[80%]"
                style={{ backgroundColor: brandPrimary }}
              >
                <span>Refine the primary button padding</span>
              </div>
            </div>

            {/* Agent response */}
            <div className="flex justify-start items-start gap-2 max-w-[85%]">
              <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-white" style={{ backgroundColor: brandSecondary }}>
                <Sparkles size={10} />
              </div>
              <div className={`rounded-2xl rounded-tl-xs px-3 py-1.5 border ${isDark ? 'border-neutral-800 bg-neutral-950/80 text-neutral-200' : 'border-neutral-200 bg-neutral-100 text-neutral-800'}`}>
                <span>Updated button height to 40px and horizontal padding to 16px.</span>
              </div>
            </div>
          </div>

          {/* Bottom input */}
          <div className={`p-2 border-t flex items-center gap-1.5 ${isDark ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-200 bg-neutral-50'}`}>
            <input
              type="text"
              placeholder="Ask AI co-pilot..."
              className={`flex-1 px-2.5 py-1 text-xs rounded border ${isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-100' : 'border-neutral-300 bg-white text-neutral-900'}`}
            />
            <button
              type="button"
              className="p-1.5 rounded text-white cursor-pointer"
              style={{ backgroundColor: brandPrimary }}
            >
              <Send size={12} />
            </button>
          </div>
        </div>
      )
    }

    case 'PromptInput': {
      return (
        <div
          style={{ borderRadius: style.borderRadius || '8px' }}
          className={`w-full max-w-sm border p-3 text-left shadow-sm space-y-2 ${
            isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] text-neutral-500">
            <span className="font-medium flex items-center gap-1">
              <Sparkles size={12} style={{ color: brandPrimary }} />
              Prompt Specification
            </span>
            <span className="font-mono text-[10px]">34 tokens</span>
          </div>
          <textarea
            rows={2}
            defaultValue="Synthesize an AI-first dashboard card with live throughput sparkline."
            className={`w-full p-2 text-xs rounded border focus:outline-none ${
              isDark ? 'border-neutral-700 bg-neutral-950 text-neutral-100' : 'border-neutral-300 bg-white text-neutral-900'
            }`}
          />
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-neutral-400">Press ⌘ + Enter to generate</span>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded text-white cursor-pointer"
              style={{ backgroundColor: brandPrimary }}
            >
              <Send size={12} />
              <span>Generate</span>
            </button>
          </div>
        </div>
      )
    }

    case 'AgentStatus': {
      return (
        <div
          style={{ borderRadius: style.borderRadius || '9999px' }}
          className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 border text-xs shadow-xs ${
            isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
          }`}
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="font-semibold">{label || 'Agent Active'}</span>
          <span className="text-neutral-400">•</span>
          <span className="font-mono text-[10px] text-neutral-500">Kimi k2.6 (120ms)</span>
        </div>
      )
    }

    case 'StreamingResponse': {
      return (
        <div
          style={{ borderRadius: style.borderRadius || '8px' }}
          className={`w-full max-w-sm border p-4 text-left shadow-sm space-y-2 ${
            isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: brandPrimary }}>
            <Sparkles size={14} />
            <span>Streaming Output</span>
          </div>
          <p className="text-xs leading-relaxed font-mono">
            {label || 'Generating token mappings: export interface BrandTokens { primary: #635bff, secondary: #06b6d4 }'}
            <span className="inline-block w-2 h-3.5 ml-1 animate-pulse" style={{ backgroundColor: brandPrimary }} />
          </p>
        </div>
      )
    }

    case 'GenerationProgress': {
      return (
        <div
          style={{ borderRadius: style.borderRadius || '8px' }}
          className={`w-full max-w-sm border p-4 text-left shadow-sm space-y-3 ${
            isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">{label || 'Generation Pipeline'}</span>
            <span className="font-mono text-[11px] font-bold" style={{ color: brandPrimary }}>75%</span>
          </div>
          <div className={`h-2 w-full rounded-full overflow-hidden ${isDark ? 'bg-neutral-800' : 'bg-neutral-200'}`}>
            <div className="h-full rounded-full transition-all" style={{ width: '75%', backgroundColor: brandPrimary }} />
          </div>
          <div className="flex justify-between text-[10px] text-neutral-500 pt-1">
            <span className="text-emerald-500 font-medium">✓ Intent</span>
            <span className="text-emerald-500 font-medium">✓ Foundations</span>
            <span className="font-semibold" style={{ color: brandPrimary }}>▶ Themes</span>
            <span className="text-neutral-400">Assembly</span>
          </div>
        </div>
      )
    }

    case 'AiPreviewCard': {
      return (
        <div
          style={{ borderRadius: style.borderRadius || '8px' }}
          className={`w-full max-w-sm border p-4 text-left shadow-md space-y-3 ${
            isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-xs">AI Suggested Component</span>
            <Badge variant="secondary" className="text-[10px]">Draft</Badge>
          </div>
          <div className={`p-3 rounded border text-xs text-center ${isDark ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-200 bg-neutral-50'}`}>
            <span className="text-xs font-semibold">Hero Stat Card</span>
            <p className="text-[11px] text-neutral-500 mt-1">Lightweight KPI card with trend indicator</p>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button size="sm" variant="outline">Reject</Button>
            <button
              type="button"
              className="px-3 py-1.5 text-xs font-semibold rounded text-white cursor-pointer"
              style={{ backgroundColor: brandPrimary }}
            >
              Accept Spec
            </button>
          </div>
        </div>
      )
    }

    case 'RecommendationCard': {
      return (
        <div
          style={{ borderRadius: style.borderRadius || '8px' }}
          className={`w-full max-w-sm border p-4 text-left shadow-md space-y-2.5 ${
            isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Sparkles size={16} style={{ color: brandPrimary }} />
            <span className="font-bold text-xs">{label || 'Contrast Optimization'}</span>
          </div>
          <p className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
            WCAG 2.2 audit detected 4.1:1 ratio. Shifting step 600 to #635bff boosts ratio to 5.4:1 AA.
          </p>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              className="px-3 py-1.5 text-xs font-semibold rounded text-white cursor-pointer"
              style={{ backgroundColor: brandPrimary }}
            >
              Apply Fix
            </button>
          </div>
        </div>
      )
    }

    case 'ModelSelector': {
      return (
        <div
          style={{ borderRadius: style.borderRadius || '6px' }}
          className={`inline-flex items-center justify-between gap-3 border px-3 py-1.5 text-xs shadow-xs cursor-pointer ${
            isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-100' : 'border-neutral-300 bg-white text-neutral-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Bot size={14} style={{ color: brandPrimary }} />
            <span className="font-semibold">DeepSeek V4.1 Flash</span>
          </div>
          <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded">Fast</span>
          <ChevronDown size={14} className="text-neutral-400" />
        </div>
      )
    }

    case 'Popover': {
      return (
        <div
          style={{ borderRadius: style.borderRadius || '8px' }}
          className={`w-full max-w-xs border p-3.5 text-left shadow-lg space-y-2 ${
            isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'
          }`}
        >
          <span className="font-semibold text-xs block">{label}</span>
          <p className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>Contextual popover overlay with action triggers.</p>
          <div className="pt-1 flex justify-end">
            <Button size="sm">Dismiss</Button>
          </div>
        </div>
      )
    }

    case 'SearchInput': {
      const isFilled = variant === 'filled'
      const isShortcut = variant === 'with-shortcut' || variant === 'default'
      return (
        <div className="relative flex items-center w-full min-w-[350px] max-w-md">
          <Search size={15} className={`absolute left-3 ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`} />
          <input
            type="text"
            readOnly
            value=""
            placeholder={label || 'Search components, tokens...'}
            style={{ borderRadius: style.borderRadius || '8px' }}
            className={`w-full min-w-[350px] pl-9 pr-12 py-2 text-xs border ${
              isFilled
                ? isDark ? 'border-transparent bg-neutral-800 text-neutral-200' : 'border-transparent bg-neutral-100 text-neutral-800'
                : isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-neutral-50 text-neutral-800'
            }`}
          />
          {isShortcut && (
            <span className={`absolute right-2.5 px-1.5 py-0.5 text-[10px] font-mono border rounded ${
              isDark ? 'border-neutral-700 bg-neutral-800 text-neutral-400' : 'border-neutral-200 bg-white text-neutral-500'
            }`}>⌘K</span>
          )}
        </div>
      )
    }

    case 'NumberInput': {
      return (
        <div style={{ borderRadius: style.borderRadius || '8px' }} className={`inline-flex items-center border overflow-hidden ${
          isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
        }`}>
          <span className="px-3 py-1.5 text-xs font-mono">42</span>
          <div className="flex flex-col border-l border-inherit">
            <button type="button" className="px-1.5 py-0.5 hover:bg-neutral-500/10 text-neutral-400"><ChevronUp size={11} /></button>
            <button type="button" className="px-1.5 py-0.5 hover:bg-neutral-500/10 text-neutral-400"><ChevronDown size={11} /></button>
          </div>
        </div>
      )
    }

    case 'PasswordInput': {
      return (
        <div className="relative flex items-center w-full max-w-xs">
          <Lock size={14} className={`absolute left-3 ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`} />
          <input
            type="password"
            readOnly
            value="••••••••••••"
            style={{ borderRadius: style.borderRadius || '8px' }}
            className={`w-full pl-9 pr-9 py-2 text-xs border ${
              isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
            }`}
          />
          <Eye size={14} className={`absolute right-3 cursor-pointer ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`} />
        </div>
      )
    }

    case 'FileUpload': {
      return (
        <div style={{ borderRadius: style.borderRadius || '10px' }} className={`w-full max-w-sm border-2 border-dashed p-6 text-center space-y-2 cursor-pointer transition-colors ${
          isDark ? 'border-neutral-700 bg-neutral-900/50 hover:bg-neutral-900' : 'border-neutral-300 bg-neutral-50/50 hover:bg-neutral-50'
        }`}>
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500">
            <Upload size={18} />
          </div>
          <div>
            <p className="text-xs font-medium">Click or drag files to upload</p>
            <p className={`text-[10px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>SVG, PNG, JPG or GIF (max 10MB)</p>
          </div>
        </div>
      )
    }

    case 'SegmentedControl': {
      const v = (variant || '').toLowerCase()
      const isIcons = v === 'icons' || v === 'icon' || v === 'icon-only'
      const isLabel = v === 'label' || v === 'text'
      const activeBg = isDark ? '#262626' : '#ffffff'
      const activeText = isDark ? '#ffffff' : '#111827'
      const inactiveText = isDark ? '#a3a3a3' : '#4b5563'

      return (
        <div
          style={{ borderRadius: '9999px' }}
          className={`inline-flex items-center p-1 border select-none ${
            isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-300 bg-neutral-100'
          }`}
        >
          {isIcons ? (
            <>
              <span
                style={{ borderRadius: '9999px', backgroundColor: activeBg, color: activeText }}
                className="px-4 py-1.5 text-xs font-semibold shadow-xs flex items-center justify-center shrink-0"
              >
                ✓
              </span>
              <span style={{ color: inactiveText }} className="px-4 py-1.5 text-xs font-medium flex items-center justify-center shrink-0">
                ⊞
              </span>
              <span style={{ color: inactiveText }} className="px-4 py-1.5 text-xs font-medium flex items-center justify-center shrink-0">
                ≡
              </span>
            </>
          ) : isLabel ? (
            <>
              <span
                style={{ borderRadius: '9999px', backgroundColor: activeBg, color: activeText }}
                className="px-5 py-1.5 text-xs font-semibold shadow-xs whitespace-nowrap shrink-0"
              >
                Selected
              </span>
              <span style={{ color: inactiveText }} className="px-5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border-l border-inherit">
                Enabled
              </span>
              <span style={{ color: inactiveText }} className="px-5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border-l border-inherit">
                Enabled
              </span>
            </>
          ) : (
            <>
              <span
                style={{ borderRadius: '9999px', backgroundColor: activeBg, color: activeText }}
                className="px-4 py-1.5 text-xs font-semibold shadow-xs flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>✓</span>
                <span>Selected</span>
              </span>
              <span style={{ color: inactiveText }} className="px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border-l border-inherit">
                Enabled
              </span>
              <span style={{ color: inactiveText }} className="px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border-l border-inherit">
                Enabled
              </span>
            </>
          )}
        </div>
      )
    }

    case 'Sidebar': {
      return (
        <div style={{ borderRadius: style.borderRadius || '10px' }} className={`w-56 border p-3 space-y-3 text-left shadow-xs ${
          isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
        }`}>
          <div className="flex items-center gap-2 px-2 py-1 font-semibold text-xs border-b border-inherit pb-2">
            <div className="h-5 w-5 rounded bg-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">DS</div>
            <span>Design Studio</span>
          </div>
          <div className="space-y-1">
            <div style={{ borderRadius: '6px' }} className={`px-2.5 py-1.5 text-xs font-medium flex items-center justify-between ${
              isDark ? 'bg-neutral-800 text-white' : 'bg-neutral-100 text-neutral-900'
            }`}>
              <span>Dashboard</span>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-500 px-1 rounded font-mono">12</span>
            </div>
            <div className="px-2.5 py-1.5 text-xs text-neutral-400 hover:text-neutral-200 cursor-pointer">Projects</div>
            <div className="px-2.5 py-1.5 text-xs text-neutral-400 hover:text-neutral-200 cursor-pointer">Settings</div>
          </div>
        </div>
      )
    }

    case 'Navbar': {
      return (
        <div style={{ borderRadius: style.borderRadius || '8px' }} className={`w-full max-w-md border px-4 py-2.5 flex items-center justify-between shadow-xs ${
          isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
        }`}>
          <div className="flex items-center gap-4">
            <span className="font-bold text-xs">Acme Inc</span>
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <span className="text-neutral-900 dark:text-neutral-100 font-medium">Overview</span>
              <span>Tokens</span>
              <span>Components</span>
            </div>
          </div>
          <div className="h-6 w-6 rounded-full bg-neutral-300 dark:bg-neutral-700 flex items-center justify-center text-[10px] font-semibold">U</div>
        </div>
      )
    }

    case 'Menu':
    case 'DropdownMenu': {
      return (
        <div style={{ borderRadius: style.borderRadius || '8px' }} className={`w-48 border p-1 shadow-lg space-y-0.5 text-left text-xs ${
          isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
        }`}>
          <div className="px-2.5 py-1.5 rounded flex items-center justify-between hover:bg-neutral-500/10 cursor-pointer">
            <span>Edit Token</span>
            <span className="text-[10px] text-neutral-400 font-mono">⌘E</span>
          </div>
          <div className="px-2.5 py-1.5 rounded flex items-center justify-between hover:bg-neutral-500/10 cursor-pointer">
            <span>Duplicate</span>
            <span className="text-[10px] text-neutral-400 font-mono">⌘D</span>
          </div>
          <div className="my-1 border-t border-inherit"></div>
          <div className="px-2.5 py-1.5 rounded text-red-500 hover:bg-red-500/10 cursor-pointer">Delete</div>
        </div>
      )
    }

    case 'Skeleton': {
      return (
        <div className="w-full max-w-xs space-y-2">
          <div style={{ borderRadius: style.borderRadius || '4px' }} className={`h-4 w-3/4 animate-pulse ${
            isDark ? 'bg-neutral-800' : 'bg-neutral-200'
          }`} />
          <div style={{ borderRadius: style.borderRadius || '4px' }} className={`h-3 w-full animate-pulse ${
            isDark ? 'bg-neutral-800' : 'bg-neutral-200'
          }`} />
          <div style={{ borderRadius: style.borderRadius || '4px' }} className={`h-3 w-1/2 animate-pulse ${
            isDark ? 'bg-neutral-800' : 'bg-neutral-200'
          }`} />
        </div>
      )
    }

    case 'Separator': {
      return (
        <div className="w-full max-w-xs py-3 flex items-center gap-3">
          <div className={`h-px flex-1 ${isDark ? 'bg-neutral-800' : 'bg-neutral-200'}`} />
          <span className="text-[10px] text-neutral-400 font-mono">OR</span>
          <div className={`h-px flex-1 ${isDark ? 'bg-neutral-800' : 'bg-neutral-200'}`} />
        </div>
      )
    }

    case 'EmptyState': {
      return (
        <div style={{ borderRadius: style.borderRadius || '10px' }} className={`w-full max-w-sm border p-6 text-center space-y-3 ${
          isDark ? 'border-neutral-800 bg-neutral-900/40 text-neutral-200' : 'border-neutral-200 bg-neutral-50/50 text-neutral-800'
        }`}>
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-neutral-500/10 text-neutral-400">
            <Layers size={18} />
          </div>
          <div>
            <h4 className="text-xs font-semibold">No Components Found</h4>
            <p className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>Create your first component to populate this design system.</p>
          </div>
          <Button size="sm">Add Component</Button>
        </div>
      )
    }

    case 'CommandPalette': {
      return (
        <div style={{ borderRadius: style.borderRadius || '12px' }} className={`w-full max-w-sm border shadow-2xl overflow-hidden ${
          isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
        }`}>
          <div className="flex items-center gap-2 border-b border-inherit px-3 py-2">
            <Search size={14} className="text-neutral-400" />
            <input readOnly value="Type a command or search..." className="w-full bg-transparent text-xs outline-none" />
          </div>
          <div className="p-1 text-xs space-y-0.5">
            <div className="px-2 py-1 text-[10px] text-neutral-400 font-semibold tracking-wider">ACTIONS</div>
            <div className={`px-2 py-1.5 rounded flex items-center justify-between cursor-pointer ${
              isDark ? 'bg-neutral-800' : 'bg-neutral-100'
            }`}>
              <span>Export Design Tokens (DTCG)</span>
              <span className="text-[10px] font-mono text-neutral-400">↵</span>
            </div>
            <div className="px-2 py-1.5 rounded flex items-center justify-between text-neutral-400 hover:text-neutral-200 cursor-pointer">
              <span>Sync with Figma Variables</span>
              <span className="text-[10px] font-mono text-neutral-400">⌘S</span>
            </div>
          </div>
        </div>
      )
    }

    case 'AlertDialog': {
      return (
        <div style={{ borderRadius: style.borderRadius || '10px' }} className={`w-full max-w-xs border p-4 space-y-3 shadow-xl ${
          isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
        }`}>
          <div className="flex items-center gap-2 text-red-500 font-semibold text-xs">
            <AlertTriangle size={15} />
            <span>Delete Project?</span>
          </div>
          <p className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>This action cannot be undone. All tokens and components will be permanently deleted.</p>
          <div className="flex justify-end gap-2 pt-1">
            <Button size="sm" variant="outline">Cancel</Button>
            <Button size="sm" variant="danger">Delete</Button>
          </div>
        </div>
      )
    }

    case 'List': {
      return (
        <div style={{ borderRadius: style.borderRadius || '8px' }} className={`w-full max-w-sm border divide-y overflow-hidden text-xs text-left ${
          isDark ? 'border-neutral-800 divide-neutral-800 bg-neutral-900 text-neutral-200' : 'border-neutral-200 divide-neutral-100 bg-white text-neutral-800'
        }`}>
          <div className="p-2.5 flex items-center justify-between hover:bg-neutral-500/5 cursor-pointer">
            <span className="font-medium">Primary Indigo</span>
            <span className="text-[10px] font-mono text-neutral-400">#635BFF</span>
          </div>
          <div className="p-2.5 flex items-center justify-between hover:bg-neutral-500/5 cursor-pointer">
            <span className="font-medium">Secondary Cyan</span>
            <span className="text-[10px] font-mono text-neutral-400">#06B6D4</span>
          </div>
        </div>
      )
    }

    case 'Timeline': {
      return (
        <div className="space-y-3 text-left pl-3 text-xs border-l-2 border-indigo-500/30">
          <div className="relative pl-3">
            <span className="absolute -left-[19px] top-1 h-2.5 w-2.5 rounded-full bg-indigo-500 ring-4 ring-indigo-500/20" />
            <p className="font-semibold text-xs">v1.2.0 Released</p>
            <p className="text-[10px] text-neutral-400">Today at 14:30</p>
          </div>
          <div className="relative pl-3">
            <span className="absolute -left-[19px] top-1 h-2.5 w-2.5 rounded-full bg-neutral-400" />
            <p className="font-semibold text-xs">Tokens Audited (WCAG AA)</p>
            <p className="text-[10px] text-neutral-400">Yesterday</p>
          </div>
        </div>
      )
    }

    case 'Calendar': {
      return (
        <div style={{ borderRadius: style.borderRadius || '10px' }} className={`w-full max-w-xs border p-3 text-center space-y-2 shadow-xs ${
          isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
        }`}>
          <div className="flex items-center justify-between font-semibold text-xs px-1">
            <span>November 2026</span>
            <div className="flex gap-1 text-neutral-400">
              <ChevronDown size={14} className="rotate-90 cursor-pointer" />
              <ChevronDown size={14} className="-rotate-90 cursor-pointer" />
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-[10px] font-mono">
            {['S','M','T','W','T','F','S'].map((d, i) => <span key={i} className="text-neutral-400">{d}</span>)}
            {[1,2,3,4,5,6,7].map((n) => (
              <span key={n} style={n === 5 ? { backgroundColor: brandPrimary, color: '#fff' } : {}} className={`py-1 rounded ${
                n === 5 ? 'font-bold' : isDark ? 'hover:bg-neutral-800' : 'hover:bg-neutral-100'
              }`}>{n}</span>
            ))}
          </div>
        </div>
      )
    }

    case 'ChartContainer': {
      const v = (variant || '').toLowerCase().trim()
      if (v.includes('line')) {
        return (
          <div className={`w-full max-w-sm rounded-lg border p-3 space-y-2 text-left ${isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-white'}`}>
            <div className="flex justify-between items-center text-xs">
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-neutral-900'}`}>Line Chart</span>
              <span className="text-emerald-500 font-mono font-medium">+12.4%</span>
            </div>
            <svg viewBox="0 0 120 40" className="w-full h-12 text-indigo-500">
              <path d="M 5 35 Q 30 10 60 25 T 115 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="115" cy="8" r="3" fill="currentColor" />
            </svg>
          </div>
        )
      }
      if (v.includes('bar')) {
        return (
          <div className={`w-full max-w-sm rounded-lg border p-3 space-y-2 text-left ${isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-white'}`}>
            <div className="flex justify-between items-center text-xs">
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-neutral-900'}`}>Bar Chart</span>
              <span className="text-neutral-400 font-mono">99.4%</span>
            </div>
            <div className="flex items-end justify-between h-12 gap-1.5 pt-2 px-1">
              {[35, 60, 45, 90, 75, 100, 55, 80].map((h, i) => (
                <div key={i} style={{ height: `${h}%` }} className="w-full rounded-t-[2px] bg-indigo-500 opacity-85 hover:opacity-100 transition-opacity" />
              ))}
            </div>
          </div>
        )
      }
      if (v.includes('area')) {
        return (
          <div className={`w-full max-w-sm rounded-lg border p-3 space-y-2 text-left ${isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-white'}`}>
            <div className="flex justify-between items-center text-xs">
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-neutral-900'}`}>Area Chart</span>
              <span className="text-indigo-400 font-mono font-medium">Vol 2.4M</span>
            </div>
            <svg viewBox="0 0 120 40" className="w-full h-12 text-indigo-500">
              <defs>
                <linearGradient id="areaGradFallback" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d="M 5 35 Q 30 12 60 22 T 115 10 L 115 38 L 5 38 Z" fill="url(#areaGradFallback)" />
              <path d="M 5 35 Q 30 12 60 22 T 115 10" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </div>
        )
      }
      if (v.includes('pie') || v.includes('donut')) {
        return (
          <div className={`w-full max-w-sm rounded-lg border p-3 flex items-center justify-between gap-4 text-left ${isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-white'}`}>
            <svg viewBox="0 0 42 42" className="size-14 -rotate-90">
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="currentColor" strokeWidth="5" className={isDark ? 'text-neutral-800' : 'text-neutral-200'} />
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#10b981" strokeWidth="5" strokeDasharray="40 60" strokeDashoffset="0" />
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#6366f1" strokeWidth="5" strokeDasharray="35 65" strokeDashoffset="-40" />
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f59e0b" strokeWidth="5" strokeDasharray="25 75" strokeDashoffset="-75" />
            </svg>
            <div className="space-y-1 text-[11px] flex-1">
              <div className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-500" /><span>Active (40%)</span></div>
              <div className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-indigo-500" /><span>Pending (35%)</span></div>
              <div className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-amber-500" /><span>Archived (25%)</span></div>
            </div>
          </div>
        )
      }
      if (v.includes('mixed')) {
        return (
          <div className={`w-full max-w-sm rounded-lg border p-3 space-y-2 text-left ${isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-white'}`}>
            <div className="flex justify-between items-center text-xs">
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-neutral-900'}`}>Mixed Chart</span>
              <span className="text-neutral-400 text-[10px]">Bars + Trend</span>
            </div>
            <div className="relative h-12">
              <div className="absolute inset-0 flex items-end justify-between gap-1.5 pt-2">
                {[40, 70, 50, 85, 65, 95].map((h, i) => (
                  <div key={i} style={{ height: `${h}%` }} className={`w-full rounded-t-[2px] ${isDark ? 'bg-neutral-800' : 'bg-neutral-200'}`} />
                ))}
              </div>
              <svg viewBox="0 0 120 40" className="absolute inset-0 w-full h-full text-indigo-500">
                <path d="M 5 30 Q 30 15 60 25 T 115 10" fill="none" stroke="currentColor" strokeWidth="2.5" />
              </svg>
            </div>
          </div>
        )
      }
      return (
        <div className={`w-full max-w-sm rounded-lg border p-3 flex items-center justify-between text-left ${isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-white'}`}>
          <div>
            <div className="text-[10px] text-neutral-400 font-medium">Compact KPI</div>
            <div className={`text-base font-bold leading-tight ${isDark ? 'text-white' : 'text-neutral-900'}`}>99.4%</div>
            <div className="text-[10px] text-emerald-500 font-medium">+4.2% today</div>
          </div>
          <svg viewBox="0 0 60 25" className="w-16 h-8 text-emerald-500">
            <path d="M 2 20 L 15 15 L 25 18 L 40 8 L 58 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )
    }

    case 'Container':
    case 'Stack':
    case 'Grid': {
      return (
        <div style={{ borderRadius: style.borderRadius || '8px' }} className={`w-full max-w-sm border-2 border-dashed p-4 flex gap-2 justify-center items-center ${
          isDark ? 'border-neutral-800 bg-neutral-900/40' : 'border-neutral-300 bg-neutral-50/50'
        }`}>
          <div className="px-3 py-1.5 rounded bg-indigo-500/20 text-indigo-500 text-xs font-mono">Item 1</div>
          <div className="px-3 py-1.5 rounded bg-indigo-500/20 text-indigo-500 text-xs font-mono">Item 2</div>
          <div className="px-3 py-1.5 rounded bg-indigo-500/20 text-indigo-500 text-xs font-mono">Item 3</div>
        </div>
      )
    }

    case 'ScrollArea': {
      return (
        <div style={{ borderRadius: style.borderRadius || '8px' }} className={`w-full max-w-xs h-24 border p-2 overflow-y-auto text-xs text-left space-y-1.5 ${
          isDark ? 'border-neutral-800 bg-neutral-900 text-neutral-300' : 'border-neutral-200 bg-white text-neutral-700'
        }`}>
          <p>Custom styled scrollable container with theme scrollbar.</p>
          <p className="text-neutral-400 text-[11px]">Item 1 — Primitive color scales generated.</p>
          <p className="text-neutral-400 text-[11px]">Item 2 — Semantic theme tokens mapped.</p>
          <p className="text-neutral-400 text-[11px]">Item 3 — WCAG 2.2 AA contrast verified.</p>
        </div>
      )
    }

    case 'MultiSelect':
    case 'TagInput': {
      return (
        <div style={{ borderRadius: style.borderRadius || '8px' }} className={`w-full max-w-sm border p-1.5 flex flex-wrap gap-1 items-center ${
          isDark ? 'border-neutral-700 bg-neutral-900' : 'border-neutral-200 bg-white'
        }`}>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 text-xs font-medium">
            <span>React</span>
            <X size={11} className="cursor-pointer hover:text-indigo-700" />
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 text-xs font-medium">
            <span>Tailwind</span>
            <X size={11} className="cursor-pointer hover:text-indigo-700" />
          </span>
          <span className={`text-xs pl-1 ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>+ Add tag...</span>
        </div>
      )
    }

    case 'Combobox': {
      return (
        <div className="relative w-full max-w-xs">
          <input
            type="text"
            readOnly
            value="Inter Display"
            style={{ borderRadius: style.borderRadius || '8px' }}
            className={`w-full pl-3 pr-8 py-2 text-xs border ${
              isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
            }`}
          />
          <ChevronDown size={14} className="absolute right-2.5 top-2.5 text-neutral-400 pointer-events-none" />
        </div>
      )
    }

    case 'Stepper': {
      return (
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-500">
            <span className="h-5 w-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px]"><Check size={11} /></span>
            <span>Intent</span>
          </div>
          <div className="h-0.5 w-6 bg-emerald-500" />
          <div className="flex items-center gap-1.5 font-semibold text-indigo-500">
            <span className="h-5 w-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[10px]">2</span>
            <span>Tokens</span>
          </div>
          <div className="h-0.5 w-6 bg-neutral-300 dark:bg-neutral-700" />
          <div className="flex items-center gap-1.5 text-neutral-400">
            <span className="h-5 w-5 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-[10px]">3</span>
            <span>Components</span>
          </div>
        </div>
      )
    }

    case 'Rating': {
      return (
        <div className="inline-flex items-center gap-1 text-amber-400">
          <Star size={16} fill="currentColor" />
          <Star size={16} fill="currentColor" />
          <Star size={16} fill="currentColor" />
          <Star size={16} fill="currentColor" />
          <Star size={16} className="text-neutral-300 dark:text-neutral-700" />
          <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 ml-1">4.0</span>
        </div>
      )
    }

    case 'CopyButton': {
      return (
        <button
          type="button"
          style={{ borderRadius: style.borderRadius || '6px' }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border shadow-2xs hover:bg-neutral-500/10 transition-colors ${
            isDark ? 'border-neutral-700 bg-neutral-900 text-neutral-200' : 'border-neutral-200 bg-white text-neutral-800'
          }`}
        >
          <Copy size={13} className="text-neutral-400" />
          <span>Copy</span>
        </button>
      )
    }

    case 'CodeBlock': {
      return (
        <div style={{ borderRadius: style.borderRadius || '8px' }} className={`w-full max-w-sm border overflow-hidden text-left font-mono text-[11px] ${
          isDark ? 'border-neutral-800 bg-neutral-950 text-neutral-200' : 'border-neutral-200 bg-neutral-900 text-neutral-100'
        }`}>
          <div className="flex items-center justify-between px-3 py-1.5 bg-neutral-800/50 border-b border-inherit text-neutral-400 text-[10px]">
            <span>Button.tsx</span>
            <Copy size={12} className="cursor-pointer hover:text-white" />
          </div>
          <div className="p-3 space-y-0.5">
            <div><span className="text-purple-400">export</span> <span className="text-blue-400">function</span> <span className="text-yellow-300">Button</span>() &#123;</div>
            <div className="pl-3 text-neutral-400">{'// Token-bound component'}</div>
            <div>&#125;</div>
          </div>
        </div>
      )
    }

    case 'CommandShortcut': {
      return (
        <kbd style={{ borderRadius: '4px' }} className={`inline-flex items-center gap-0.5 px-2 py-0.5 text-[11px] font-mono border shadow-2xs ${
          isDark ? 'border-neutral-700 bg-neutral-800 text-neutral-300' : 'border-neutral-300 bg-neutral-100 text-neutral-700'
        }`}>
          <span>⌘</span>
          <span>K</span>
        </kbd>
      )
    }

    default: {
      return (
        <div
          style={{
            ...style,
            borderRadius: style.borderRadius,
          }}
          className={`border inline-flex items-center justify-center font-medium shadow-xs px-4 py-2 ${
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
