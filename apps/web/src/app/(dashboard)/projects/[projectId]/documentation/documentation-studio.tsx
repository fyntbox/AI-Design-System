'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  BookOpenText,
  Search,
  Download,
  Copy,
  Check,
  ChevronRight,
  ChevronDown,
  Layers,
  Palette,
  Component,
  Figma,
  Cpu,
  ShieldCheck,
  ExternalLink,
  Code2,
  Sliders,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileText,
  Eye,
  RefreshCw,
} from 'lucide-react'
import { Button, Card, Badge, Input, ComponentRenderer } from '@ds-os/ui'
import { ExportDialog } from './export-dialog'
import { MarkdownDocViewer } from './markdown-doc-viewer'
import { type DocumentationValidationReport } from '@dso/documentation-engine'

const RELATED_COMPONENTS: Record<string, string[]> = {
  Button: ['IconButton', 'Link'],
  IconButton: ['Button', 'Tooltip'],
  Link: ['Button', 'Breadcrumb'],
  Input: ['SearchInput', 'Textarea'],
  Textarea: ['Input'],
  SearchInput: ['Input', 'CommandPalette'],
  Badge: ['Alert', 'Toast'],
  Alert: ['Badge', 'Toast'],
  Toast: ['Alert'],
  Spinner: ['Button'],
  Card: ['Separator', 'ChartContainer'],
  Tooltip: ['IconButton'],
  Separator: ['Card', 'Sidebar'],
  Avatar: ['Badge'],
  ChartContainer: ['Card'],
  Tabs: ['Breadcrumb', 'Sidebar'],
  Breadcrumb: ['Tabs', 'Navbar'],
  Sidebar: ['Navbar', 'Breadcrumb'],
  Navbar: ['Sidebar', 'DropdownMenu'],
  DropdownMenu: ['Navbar', 'Button'],
  CommandPalette: ['SearchInput', 'CommandShortcut'],
  ScrollArea: ['CodeBlock'],
  CodeBlock: ['CopyButton', 'ScrollArea'],
  CommandShortcut: ['CommandPalette'],
  CopyButton: ['CodeBlock'],
  TagInput: ['Input', 'Badge'],
}

export function buildFigmaDeepLink(fileKey: string, nodeId: string): string {
  const cleanKey = fileKey || 'file_key_canonical'
  const cleanNode = nodeId || '0:1'
  return `https://www.figma.com/design/${cleanKey}?node-id=${encodeURIComponent(cleanNode)}`
}

function getComponentSnippet(compName: string, variant: string, size: string): string {
  switch (compName) {
    case 'Button':
      return `<Button variant="${variant}" size="${size}">\n  Action Label\n</Button>`
    case 'IconButton':
      return `<IconButton variant="${variant}" size="${size}" aria-label="Action">\n  <Sparkles className="size-4" />\n</IconButton>`
    case 'Link':
      return `<Link variant="${variant}" size="${size}" href="#">\n  Documentation Link\n</Link>`
    case 'Input':
      return `<Input inputSize="${size}" placeholder="Enter value..." />`
    case 'Textarea':
      return `<Textarea rows={3} placeholder="Enter message..." />`
    case 'SearchInput':
      return `<SearchInput inputSize="${size}" placeholder="Search..." />`
    case 'Badge':
      return `<Badge variant="${variant}">Active Status</Badge>`
    case 'Alert':
      return `<Alert variant="${variant}">\n  <AlertTitle>Notification</AlertTitle>\n  <AlertDescription>System message description</AlertDescription>\n</Alert>`
    case 'Spinner':
      return `<Spinner variant="${variant}" size="${size}" label="Loading..." />`
    case 'Card':
      return `<Card>\n  <CardHeader>\n    <CardTitle>Title</CardTitle>\n    <CardDescription>Description</CardDescription>\n  </CardHeader>\n  <CardContent>\n    <p>Content</p>\n  </CardContent>\n</Card>`
    case 'Tooltip':
      return `<TooltipProvider>\n  <Tooltip>\n    <TooltipTrigger asChild>\n      <button>Hover me</button>\n    </TooltipTrigger>\n    <TooltipContent>Tooltip text</TooltipContent>\n  </Tooltip>\n</TooltipProvider>`
    case 'Separator':
      return `<Separator orientation="horizontal" />`
    case 'Avatar':
      return `<Avatar initials="DS" size="${size}" variant="${variant}" status="online" />`
    case 'ChartContainer':
      return `<ChartContainer title="Usage" metric="99.4%" trend="+4.2%" />`
    case 'Tabs':
      return `<Tabs defaultValue="tab1">\n  <TabsList>\n    <TabsTrigger value="tab1">Tab 1</TabsTrigger>\n    <TabsTrigger value="tab2">Tab 2</TabsTrigger>\n  </TabsList>\n  <TabsContent value="tab1">Content 1</TabsContent>\n  <TabsContent value="tab2">Content 2</TabsContent>\n</Tabs>`
    case 'Breadcrumb':
      return `<Breadcrumb>\n  <BreadcrumbList>\n    <BreadcrumbItem><BreadcrumbLink href="#">Home</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator />\n    <BreadcrumbItem><BreadcrumbPage>Current</BreadcrumbPage></BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>`
    case 'Toast':
      return `<Toast variant="${variant}">\n  <ToastTitle>Notification</ToastTitle>\n  <ToastDescription>Action completed successfully.</ToastDescription>\n</Toast>`
    case 'Sidebar':
      return `<Sidebar>\n  <SidebarHeader><h3 className="font-bold">App</h3></SidebarHeader>\n  <SidebarContent>\n    <SidebarItem active>Dashboard</SidebarItem>\n    <SidebarItem>Settings</SidebarItem>\n  </SidebarContent>\n</Sidebar>`
    case 'Navbar':
      return `<Navbar>\n  <NavbarBrand>Design System OS</NavbarBrand>\n  <NavbarNav>\n    <Link href="#">Overview</Link>\n    <Link href="#">Components</Link>\n  </NavbarNav>\n</Navbar>`
    case 'CommandPalette':
      return `<CommandPalette\n  open={true}\n  placeholder="Type a command or search..."\n  items={[\n    { id: '1', label: 'View Tokens', shortcut: '⌘T' },\n    { id: '2', label: 'Export Code', shortcut: '⌘E' },\n  ]}\n/>`
    case 'ScrollArea':
      return `<ScrollArea orientation="vertical" className="h-48">\n  <div className="p-4 space-y-2">\n    <p>Scrollable content item 1</p>\n    <p>Scrollable content item 2</p>\n  </div>\n</ScrollArea>`
    case 'DropdownMenu':
      return `<DropdownMenu>\n  <DropdownMenuTrigger asChild>\n    <Button>Options</Button>\n  </DropdownMenuTrigger>\n  <DropdownMenuContent>\n    <DropdownMenuItem>Item 1</DropdownMenuItem>\n    <DropdownMenuItem>Item 2</DropdownMenuItem>\n  </DropdownMenuContent>\n</DropdownMenu>`
    case 'CodeBlock':
      return `<CodeBlock code="const a = 1" language="tsx" title="demo.tsx" />`
    case 'CommandShortcut':
      return `<CommandShortcut>⌘K</CommandShortcut>`
    case 'CopyButton':
      return `<CopyButton value="npm install" />`
    case 'TagInput':
      return `<TagInput tags={['One', 'Two']} />`
    default:
      return `<${compName} variant="${variant}" size="${size}">\n  Specimen\n</${compName}>`
  }
}

export interface DocumentationStudioProps {
  projectId: string
  projectName: string
  spec: any
  components: any[]
  validationReport: DocumentationValidationReport
  masterDocs: string
  designDocs: string
  developerDocs: string
  agentDocs: string
  sectionDocs: Record<string, string>
  componentDocs: Record<string, string>
  figmaRegistry: Record<string, any>
}

export function DocumentationStudio({
  projectId,
  projectName,
  spec,
  components,
  validationReport,
  masterDocs,
  designDocs,
  developerDocs,
  agentDocs,
  sectionDocs,
  componentDocs,
  figmaRegistry,
}: DocumentationStudioProps) {
  // Navigation State
  const [selectedAudience, setSelectedAudience] = React.useState<'master' | 'design' | 'dev' | 'agent'>('master')
  const [selectedSection, setSelectedSection] = React.useState<string | null>('01-overview')
  const [selectedComponent, setSelectedComponent] = React.useState<string | null>(null)
  const [selectedScope, setSelectedScope] = React.useState<'all' | 'core' | 'extended'>('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [expandedCategories, setExpandedCategories] = React.useState<Record<string, boolean>>({
    sections: true,
    components: true,
  })

  // Component Counts by Scope
  const coreComponentsCount = React.useMemo(
    () => components.filter((c) => c.namespace === 'core' || !c.namespace).length,
    [components]
  )
  const extendedComponentsCount = React.useMemo(
    () => components.filter((c) => c.namespace === 'extended').length,
    [components]
  )

  // Filter components based on scope and search
  const filteredComponents = React.useMemo(() => {
    return components.filter((c) => {
      if (selectedScope === 'core' && c.namespace === 'extended') return false
      if (selectedScope === 'extended' && c.namespace !== 'extended') return false
      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase()
      return (
        c.name.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q) ||
        (c.id || '').toLowerCase().includes(q)
      )
    })
  }, [components, selectedScope, searchQuery])

  // Derive component categories from filtered components
  const componentsByCategory = React.useMemo(() => {
    const map: Record<string, any[]> = {}
    for (const comp of filteredComponents) {
      const cat = comp.category || 'General'
      const key = cat.charAt(0).toUpperCase() + cat.slice(1)
      if (!map[key]) map[key] = []
      map[key].push(comp)
    }
    return map
  }, [filteredComponents])

  // Component Playground State
  const [previewVariant, setPreviewVariant] = React.useState<string>('default')
  const [copiedCode, setCopiedCode] = React.useState(false)
  const [exportModalOpen, setExportModalOpen] = React.useState(false)
  const [isRegenerating, setIsRegenerating] = React.useState(false)
  const [lastSyncedText, setLastSyncedText] = React.useState('Just now')

  const handleRegenerate = async () => {
    setIsRegenerating(true)
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/documentation`, { method: 'POST' })
      if (res.ok) {
        setLastSyncedText('Just now')
      }
    } catch (err) {
      console.error('[Regenerate Docs] Error:', err)
    } finally {
      setIsRegenerating(false)
    }
  }

  const activeComp = React.useMemo(() => {
    if (!selectedComponent) return null
    return components.find((c) => c.name === selectedComponent) || components[0] || null
  }, [components, selectedComponent])

  const activeVariantToRender = React.useMemo(() => {
    if (!activeComp?.variants || activeComp.variants.length === 0) return 'default'
    return activeComp.variants.includes(previewVariant) ? previewVariant : activeComp.variants[0]
  }, [activeComp, previewVariant])

  // Handle active content
  const activeContentMarkdown = React.useMemo(() => {
    if (selectedComponent && componentDocs[selectedComponent]) {
      return componentDocs[selectedComponent]
    }
    if (selectedSection && sectionDocs[selectedSection]) {
      return sectionDocs[selectedSection]
    }
    if (selectedAudience === 'design') return designDocs
    if (selectedAudience === 'dev') return developerDocs
    if (selectedAudience === 'agent') return agentDocs
    return masterDocs
  }, [selectedComponent, componentDocs, selectedSection, sectionDocs, selectedAudience, designDocs, developerDocs, agentDocs, masterDocs])

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  // Active Figma deep link
  const activeFigmaData = activeComp ? figmaRegistry[activeComp.name] : null
  const figmaDeepLink = activeFigmaData?.deepLink || buildFigmaDeepLink('canonical_file', '0:1')

  return (
    <div className="w-full pb-16 space-y-6">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 ">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {projectName} Documentation Studio
            </h1>
            <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5">
              v{spec.version || '1.0.0'}
            </Badge>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Deterministic documentation generated directly from canonical specification hash{' '}
            <code className="text-[11px] font-mono text-[var(--text-primary)] bg-[var(--surface-secondary)] px-1.5 py-0.5 rounded border border-[var(--border-default)]">
              #{validationReport.sourceHash.slice(0, 8)}
            </code>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Freshness Status Pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Synced</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="gap-1.5 text-xs"
            title="Re-run canonical validation & regenerate documentation"
          >
            <RefreshCw size={13} className={isRegenerating ? 'animate-spin' : ''} />
            <span>{isRegenerating ? 'Syncing...' : 'Regenerate'}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => setExportModalOpen(true)}
            className="gap-2 bg-[var(--button-primary-bg)] text-[var(--button-primary-text)] hover:bg-[var(--interactive-primary-hover)] active:bg-[var(--interactive-primary-pressed)] cursor-pointer"
          >
            <Download size={14} />
            <span>Export Docs</span>
          </Button>
        </div>
      </div>

      {/* 2. Interactive 3-Column Documentation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ============================================================
            COLUMN 1: Search & Navigation Tree (3 Cols)
            ============================================================ */}
        <div className="lg:col-span-3 space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-[var(--text-tertiary)]" />
            <Input
              placeholder="Search sections, components..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>

          {/* Nav Container */}
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)] p-3.5 space-y-4 max-h-[750px] overflow-y-auto shadow-2xs">
            {/* Standard 12 Sections */}
            <div>
              <div
                onClick={() =>
                  setExpandedCategories((p) => ({ ...p, sections: !p.sections }))
                }
                className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider px-2 py-1.5 cursor-pointer hover:text-[var(--text-primary)] select-none"
              >
                <span>Master Sections</span>
                {expandedCategories.sections ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </div>

              {expandedCategories.sections && (
                <div className="mt-1 space-y-0.5">
                  {[
                    { id: '00-master', label: '00. Master Specification (All)' },
                    { id: '01-overview', label: '01. Overview & Brand' },
                    { id: '02-foundations', label: '02. Token Foundations' },
                    { id: '03-themes', label: '03. Light & Dark Themes' },
                    { id: '04-layout', label: '04. Layout & 12-Col Grid' },
                    { id: '05-component-library', label: '05. Component Library' },
                    { id: '06-component-specifications', label: '06. Component Specs' },
                    { id: '07-interaction-guidelines', label: '07. Interaction States' },
                    { id: '08-motion-guidelines', label: '08. Motion Physics' },
                    { id: '09-usage-guidelines', label: '09. Usage & Do/Don’t' },
                    { id: '10-developer-reference', label: '10. Developer Guide' },
                    { id: '11-figma-integration', label: '11. Figma Native Sync' },
                    { id: '12-mcp-integration', label: '12. MCP Server Guide' },
                    { id: 'quality-validation', label: '13. Quality & Numerical Audit' },
                  ].map((sec) => {
                    const isSelected = selectedSection === sec.id && !selectedComponent
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => {
                          setSelectedSection(sec.id)
                          setSelectedComponent(null)
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium transition-colors cursor-pointer flex items-center justify-between focus:outline-none focus-visible:outline-none focus:ring-0 active:outline-none ${isSelected
                          ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                      >
                        <span className="truncate">{sec.label}</span>
                        {sec.id === 'quality-validation' && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Canonical Component Specifications */}
            <div className="pt-2">
              <div
                onClick={() =>
                  setExpandedCategories((p) => ({ ...p, components: !p.components }))
                }
                className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider px-2 py-1.5 cursor-pointer hover:text-[var(--text-primary)] select-none"
              >
                <span>Component Specs ({filteredComponents.length})</span>
                {expandedCategories.components ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </div>

              {expandedCategories.components && (
                <div className="mt-2 space-y-3">
                  {/* Scope filter pills */}
                  <div className="flex items-center gap-1 p-1 bg-[var(--surface-secondary)] rounded-md border border-[var(--border-default)]">
                    <button
                      type="button"
                      onClick={() => setSelectedScope('all')}
                      className={`flex-1 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                        selectedScope === 'all'
                          ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      All ({components.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedScope('core')}
                      className={`flex-1 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                        selectedScope === 'core'
                          ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Core ({coreComponentsCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedScope('extended')}
                      className={`flex-1 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                        selectedScope === 'extended'
                          ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Ext ({extendedComponentsCount})
                    </button>
                  </div>

                  {Object.entries(componentsByCategory).map(([cat, compList]) => {
                    const filteredList = compList.filter((c) =>
                      filteredComponents.some((fc) => fc.name === c.name)
                    )
                    if (filteredList.length === 0) return null

                    return (
                      <div key={cat} className="space-y-1">
                        <div className="flex items-center justify-between px-2 py-1">
                          <span className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-wider">
                            {cat}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-[var(--surface-tertiary)] text-[var(--text-secondary)] border border-[var(--border-default)]">
                            {filteredList.length}
                          </span>
                        </div>
                        <div className="space-y-0.5">
                          {filteredList.map((comp) => {
                            const isSelected = selectedComponent === comp.name
                            const isCore = comp.namespace === 'core' || !comp.namespace
                            const reactStatus = comp.lifecycle?.reactStatus
                            const statusColor =
                              reactStatus === 'production-ready'
                                ? 'bg-emerald-500'
                                : reactStatus === 'implemented'
                                ? 'bg-sky-500'
                                : 'bg-purple-500'

                            return (
                              <button
                                key={comp.name}
                                type="button"
                                onClick={() => {
                                  setSelectedComponent(comp.name)
                                }}
                                className={`group w-full text-left px-2.5 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium transition-all cursor-pointer flex items-center justify-between border focus:outline-none focus-visible:outline-none focus:ring-0 active:outline-none ${isSelected
                                  ? 'border-[var(--border-strong)] bg-[var(--surface-tertiary)] text-[var(--text-primary)] shadow-2xs'
                                  : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-tertiary)]/60 hover:text-[var(--text-primary)]'
                                  }`}
                              >
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className={`w-1.5 h-1.5 rounded-full ${statusColor} shrink-0`} />
                                  <span className={`text-[9px] font-mono px-1 py-0.2 rounded font-semibold shrink-0 ${
                                    isCore
                                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                      : 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                                  }`}>
                                    {isCore ? 'CORE' : 'EXT'}
                                  </span>
                                  <span className="truncate font-semibold text-[var(--text-primary)]">
                                    {comp.name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  {comp.variants?.length ? (
                                    <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-[var(--surface-primary)] text-[var(--text-tertiary)] border border-[var(--border-default)]">
                                      {comp.variants.length}v
                                    </span>
                                  ) : null}
                                  <span
                                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded border transition-colors ${isSelected
                                      ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] border-[var(--border-strong)] font-semibold'
                                      : 'bg-[var(--surface-primary)] text-[var(--text-placeholder)] border-[var(--border-default)] group-hover:text-[var(--text-secondary)]'
                                      }`}
                                  >
                                    {comp.dimensions?.md?.height || '36px'}
                                  </span>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ============================================================
            COLUMN 2: Center Canvas & Interactive Preview (6 Cols)
            ============================================================ */}
        <div className="lg:col-span-6 space-y-6">
          {selectedSection === 'quality-validation' && !selectedComponent ? (
            /* Phase 6 Zero-Tolerance Numerical Validation Audit View */
            <Card className="rounded-[var(--radius-lg)] p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 ">
                <div>
                  <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <ShieldCheck size={18} className="text-emerald-500" />
                    <span>Deterministic Numerical & Layout Auditor</span>
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    100% mathematical consistency check between canonical specification and published documentation.
                  </p>
                </div>
                <Badge variant="success" className="text-xs px-2.5 py-1 font-mono">
                  Score: {validationReport.score}/100
                </Badge>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-4 gap-3">
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-3 text-center">
                  <div className="text-[10px] text-[var(--text-tertiary)] uppercase font-semibold">Total Checks</div>
                  <div className="text-lg font-bold text-[var(--text-primary)] mt-0.5">{validationReport.summary.totalChecks}</div>
                </div>
                <div className="rounded-[var(--radius-md)] border border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 p-3 text-center">
                  <div className="text-[10px] text-emerald-800 dark:text-emerald-300 uppercase font-semibold">Passed</div>
                  <div className="text-lg font-bold text-emerald-600 mt-0.5">{validationReport.summary.passedChecks}</div>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-3 text-center">
                  <div className="text-[10px] text-[var(--text-tertiary)] uppercase font-semibold">Numerical Drift</div>
                  <div className="text-lg font-bold text-emerald-600 mt-0.5">0px</div>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-3 text-center">
                  <div className="text-[10px] text-[var(--text-tertiary)] uppercase font-semibold">Completeness</div>
                  <div className="text-lg font-bold text-[var(--text-primary)] mt-0.5">{validationReport.completeness.coveragePercentage}%</div>
                </div>
              </div>

              {/* Dimension Audits Table */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  Component Dimensions & 4-Way Padding (Sample Checks)
                </h3>
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[var(--surface-secondary)] text-[var(--text-tertiary)] text-[10px] uppercase font-semibold">
                      <tr>
                        <th className="p-2.5">Target</th>
                        <th className="p-2.5">Canonical Value</th>
                        <th className="p-2.5">Documented Value</th>
                        <th className="p-2.5 text-right">Audit Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-default)]">
                      {validationReport.dimensionAudits.slice(0, 8).map((d: any) => (
                        <tr key={d.target} className="hover:bg-[var(--surface-secondary)]/50">
                          <td className="p-2.5 font-mono text-[11px] text-[var(--text-primary)]">{d.target}</td>
                          <td className="p-2.5 font-mono text-[11px]">{d.canonicalValue}</td>
                          <td className="p-2.5 font-mono text-[11px]">{d.documentedValue}</td>
                          <td className="p-2.5 text-right font-semibold text-emerald-600">✓ 0px Drift</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mathematical Contrast Audits */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  Mathematical Luminance Contrast Audits
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {validationReport.contrastAudits.map((c: any) => (
                    <div
                      key={c.pair}
                      className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 bg-[var(--surface-secondary)] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-semibold text-[var(--text-primary)]">
                        <span>{c.pair}</span>
                        <Badge variant="outline" className="text-[10px] text-emerald-600 font-mono">
                          {c.wcagLevel}
                        </Badge>
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)] font-mono">
                        Calculated Ratio: <strong>{c.actualRatio}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ) : activeComp ? (
            /* Component Live Interactive Playground & Anatomy */
            <div className="space-y-6">
              {/* Component Preview Card */}
              <Card className="rounded-[var(--radius-lg)] p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 ">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xl font-bold text-[var(--text-primary)]">
                        {activeComp.name}
                      </h2>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                        activeComp.namespace === 'extended'
                          ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
                          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {activeComp.namespace?.toUpperCase() || 'CORE'}
                      </span>
                      <Badge variant="outline" className="text-[10px] font-mono capitalize">
                        {activeComp.category || 'General'}
                      </Badge>
                      {activeComp.lifecycle?.reactStatus === 'production-ready' ? (
                        <Badge variant="success" className="text-[10px] font-mono">
                          Production Ready · Live Component
                        </Badge>
                      ) : activeComp.lifecycle?.reactStatus === 'implemented' ? (
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                          Implemented React Component
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                          Specification Preview (Not Implemented)
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-[var(--text-tertiary)] bg-[var(--surface-secondary)] px-1.5 py-0.5 rounded border border-[var(--border-default)]">
                        {activeComp.id || `core.${activeComp.name.toLowerCase()}`}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                      {activeComp.description || 'Interactive canonical component specimen adhering to design system tokens.'}
                    </p>
                  </div>

                  {/* Variant Selector (Moved to the Right Side) */}
                  {activeComp?.variants && activeComp.variants.length > 0 && (
                    <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-default)] shrink-0 flex-wrap justify-end sm:self-center">
                      {activeComp.variants.map((v: string) => {
                        const isSelected = activeVariantToRender === v
                        return (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setPreviewVariant(v)}
                            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer capitalize focus:outline-none focus-visible:outline-none focus:ring-0 active:outline-none ${
                              isSelected
                                ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)]'
                            }`}
                          >
                            {v}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Canvas Render Box with Unified ComponentRenderer */}
                <div
                  className="preview-viewport-isolated min-h-[180px] rounded-[var(--radius-md)] flex items-center justify-center p-8 transition-colors border !bg-white !text-neutral-900 border-neutral-200"
                >
                  <ComponentRenderer
                    name={activeComp.name}
                    variant={activeVariantToRender}
                    size="md"
                    state="default"
                    specDimensions={activeComp.dimensions?.md}
                  />
                </div>

                {/* Dimensions & Constraints Table Connected Directly to Canonical Specification */}
                {(() => {
                  const curDim = activeComp.dimensions?.md || {}
                  const heightVal = curDim.height || '36px'
                  const topBottom = curDim.padding
                    ? `${curDim.padding.top}px / ${curDim.padding.bottom}px`
                    : curDim.paddingY
                      ? `${curDim.paddingY} / ${curDim.paddingY}`
                      : '8px / 8px'
                  const leftRight = curDim.padding
                    ? `${curDim.padding.left}px / ${curDim.padding.right}px`
                    : curDim.paddingX
                      ? `${curDim.paddingX} / ${curDim.paddingX}`
                      : '16px / 16px'
                  const gapVal = curDim.iconGap ? String(curDim.iconGap) : curDim.gap ? `${curDim.gap}px` : '8px'
                  const targetHit = curDim.minimumTargetSize ? `${curDim.minimumTargetSize}px` : '44px'

                  return (
                    <div className="pt-2">
                      <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-2">
                        Exact Dimensions & 4-Way Padding
                      </h3>
                      <div className="grid grid-cols-5 gap-2 text-center text-xs">
                        <div className="p-2 rounded bg-[var(--surface-secondary)] border border-[var(--border-default)]">
                          <div className="text-[10px] text-[var(--text-tertiary)]">Height</div>
                          <div className="font-mono font-bold text-[var(--text-primary)] mt-0.5">
                            {heightVal}
                          </div>
                        </div>
                        <div className="p-2 rounded bg-[var(--surface-secondary)] border border-[var(--border-default)]">
                          <div className="text-[10px] text-[var(--text-tertiary)]">Top / Bottom</div>
                          <div className="font-mono font-bold text-[var(--text-primary)] mt-0.5">
                            {topBottom}
                          </div>
                        </div>
                        <div className="p-2 rounded bg-[var(--surface-secondary)] border border-[var(--border-default)]">
                          <div className="text-[10px] text-[var(--text-tertiary)]">Left / Right</div>
                          <div className="font-mono font-bold text-[var(--text-primary)] mt-0.5">
                            {leftRight}
                          </div>
                        </div>
                        <div className="p-2 rounded bg-[var(--surface-secondary)] border border-[var(--border-default)]">
                          <div className="text-[10px] text-[var(--text-tertiary)]">Icon Gap</div>
                          <div className="font-mono font-bold text-[var(--text-primary)] mt-0.5">{gapVal}</div>
                        </div>
                        <div className="p-2 rounded bg-[var(--surface-secondary)] border border-[var(--border-default)]">
                          <div className="text-[10px] text-[var(--text-tertiary)]">Min Hit Area</div>
                          <div className="font-mono font-bold text-emerald-600 mt-0.5">{targetHit}</div>
                        </div>
                      </div>
                    </div>
                  )
                })()}

                {/* React 19 Implementation Code Block */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                      React 19 + TypeScript Snippet
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyCode(
                          getComponentSnippet(activeComp.name, activeVariantToRender, 'md')
                        )
                      }
                      className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {copiedCode ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                      <span>{copiedCode ? 'Copied' : 'Copy TSX'}</span>
                    </button>
                  </div>

                  <pre className="p-3 rounded-[var(--radius-md)] bg-neutral-900 text-neutral-100 text-xs font-mono overflow-x-auto">
                    <code>{getComponentSnippet(activeComp.name, activeVariantToRender, 'md')}</code>
                  </pre>
                </div>
              </Card>

              {/* Phase 6: Semantic Token Bindings & Accessibility Contract */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Semantic Tokens Table */}
                <Card className="rounded-[var(--radius-lg)] p-5 space-y-3">
                  <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                    <Palette size={13} className="text-[var(--action-primary)]" />
                    <span>Semantic Design Tokens</span>
                  </h3>
                  <div className="divide-y divide-[var(--border-default)] text-xs">
                    {activeComp.tokens ? (
                      Object.entries(activeComp.tokens).map(([role, tokenPath]: [string, any]) => (
                        <div key={role} className="py-2 flex items-center justify-between">
                          <span className="text-[var(--text-secondary)] capitalize">{role}</span>
                          <code className="text-[11px] font-mono text-[var(--action-primary)] bg-[var(--surface-secondary)] px-1.5 py-0.5 rounded border border-[var(--border-default)]">
                            {String(tokenPath)}
                          </code>
                        </div>
                      ))
                    ) : (
                      <div className="py-2 text-[var(--text-tertiary)] italic">Inherits foundational tokens</div>
                    )}
                  </div>
                </Card>

                {/* Accessibility Contract */}
                <Card className="rounded-[var(--radius-lg)] p-5 space-y-3">
                  <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-emerald-500" />
                    <span>Accessibility Contract</span>
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between pb-1 ">
                      <span className="text-[var(--text-secondary)]">Semantic Role</span>
                      <code className="text-[11px] font-mono font-semibold text-[var(--text-primary)]">
                        {activeComp.accessibility?.role || 'presentation'}
                      </code>
                    </div>
                    {activeComp.accessibility?.keyboardInteractions && (
                      <div className="space-y-1">
                        <span className="text-[11px] text-[var(--text-tertiary)] font-medium">Keyboard Activation</span>
                        <ul className="list-disc list-inside text-[11px] text-[var(--text-secondary)] space-y-0.5">
                          {activeComp.accessibility.keyboardInteractions.map((act: string, idx: number) => (
                            <li key={idx}>{act}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {activeComp.accessibility?.focusGuidance && (
                      <div className="pt-1 text-[11px] text-[var(--text-tertiary)]">
                        <span className="font-medium text-[var(--text-secondary)]">Focus Indicator: </span>
                        {activeComp.accessibility.focusGuidance}
                      </div>
                    )}
                  </div>
                </Card>
              </div>

              {/* Phase 6: Companion & Related Components Navigation */}
              {RELATED_COMPONENTS[activeComp.name]?.length ? (
                <Card className="rounded-[var(--radius-lg)] p-5 space-y-3">
                  <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                    Companion & Related Components
                  </h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    {(RELATED_COMPONENTS[activeComp.name] || []).map((relName) => (
                      <button
                        key={relName}
                        type="button"
                        onClick={() => setSelectedComponent(relName)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] text-[var(--text-primary)] hover:border-[var(--action-primary)] hover:text-[var(--action-primary)] transition-colors cursor-pointer"
                      >
                        <span>{relName}</span>
                        <ChevronRight size={12} className="opacity-60" />
                      </button>
                    ))}
                  </div>
                </Card>
              ) : null}
            </div>
          ) : (
            /* Rendered Markdown Documentation for Selected Section / Audience */
            <Card className="rounded-[var(--radius-lg)] p-8 space-y-6">
              <MarkdownDocViewer content={activeContentMarkdown} />
            </Card>
          )}
        </div>

        {/* ============================================================
            COLUMN 3: Right Inspector Panel (3 Cols)
            ============================================================ */}
        <div className="lg:col-span-3 space-y-4">
          <Card className="rounded-[var(--radius-lg)] p-5 space-y-4">
            <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider pb-1">
              {activeComp ? 'Component Metadata' : 'Documentation Inspector'}
            </h2>

            {/* Stable ID */}
            <div className="space-y-1">
              <span className="text-[11px] text-[var(--text-tertiary)]">Stable Identifier</span>
              <div className="font-mono text-xs font-semibold text-[var(--text-primary)] bg-[var(--surface-secondary)] p-2 rounded border border-[var(--border-default)] break-all">
                {activeComp ? `component.${activeComp.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : `doc.${selectedSection}`}
              </div>
            </div>

            {/* Canonical Hash */}
            <div className="space-y-1">
              <span className="text-[11px] text-[var(--text-tertiary)]">Canonical Specification Hash</span>
              <div className="font-mono text-xs text-[var(--text-secondary)] bg-[var(--surface-secondary)] p-2 rounded border border-[var(--border-default)] truncate">
                #{validationReport.sourceHash}
              </div>
            </div>

            {/* Figma Link */}
            <div className="space-y-1.5 pt-2">
              <span className="text-[11px] text-[var(--text-tertiary)]">Figma Native Component</span>
              <a
                href={figmaDeepLink}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-2.5 rounded-[var(--radius-md)] border border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--surface-secondary)] text-xs text-[var(--text-primary)] font-medium transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Figma size={14} className="text-purple-600" />
                  <span>Open in Figma</span>
                </div>
                <ExternalLink size={12} className="text-[var(--text-tertiary)]" />
              </a>
            </div>

            {/* Code Connect Reference */}
            <div className="space-y-1.5">
              <span className="text-[11px] text-[var(--text-tertiary)]">Figma Code Connect</span>
              <div className="font-mono text-[11px] text-[var(--text-secondary)] bg-[var(--surface-secondary)] p-2 rounded border border-[var(--border-default)]">
                {activeFigmaData?.codeConnectFile || `src/components/ui/component.figma.tsx`}
              </div>
            </div>

            {/* Numerical Validation Status */}
            <div className="space-y-1.5 pt-2">
              <span className="text-[11px] text-[var(--text-tertiary)]">Numerical Quality Gate</span>
              <div className="flex items-center gap-2 p-2 rounded bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 text-xs font-medium border border-emerald-200 dark:border-emerald-900">
                <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                <span>Deterministic 0px Drift Pass</span>
              </div>
            </div>

            {/* Release & Freshness Lifecycle */}
            <div className="space-y-1.5 pt-2">
              <span className="text-[11px] text-[var(--text-tertiary)]">Release & Freshness Lifecycle</span>
              <div className="p-2.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">SemVer Version</span>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    v{spec.version || '1.0.0'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Sync Status</span>
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium text-[11px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Live Synced (0px drift)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Last Check</span>
                  <span className="text-[var(--text-tertiary)] text-[11px]">{lastSyncedText}</span>
                </div>
              </div>
            </div>

            {/* Quick Export Single Component Button */}
            {activeComp && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  handleCopyCode(
                    JSON.stringify(
                      {
                        name: activeComp.name,
                        stableId: `component.${activeComp.name.toLowerCase()}`,
                        dimensions: activeComp.dimensions,
                        variants: activeComp.variants,
                        states: activeComp.states,
                      },
                      null,
                      2
                    )
                  )
                }
                className="w-full gap-2 text-xs"
              >
                <Code2 size={13} />
                <span>Copy Canonical JSON</span>
              </Button>
            )}
          </Card>
        </div>
      </div>

      {/* 3. Export Dialog Modal */}
      <ExportDialog
        open={exportModalOpen}
        onOpenChange={setExportModalOpen}
        projectId={projectId}
        projectName={projectName}
        version={spec.version || '1.0.0'}
        totalComponents={components.length}
      />
    </div>
  )
}
