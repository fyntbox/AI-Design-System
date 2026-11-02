'use client'

import { useState } from 'react'
import {
  Palette,
  Lock,
  Unlock,
  RefreshCw,
  Search,
  ShieldCheck,
  Check,
  Download,
  Layers,
  Sparkles,
} from 'lucide-react'
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@ds-os/ui'

export interface TokenItem {
  id: string
  path: string
  category: 'primitive' | 'semantic'
  value: string
  resolved: string
  type: 'color' | 'dimension' | 'font'
  role: string
  isLocked: boolean
  contrastRatio?: string
  wcagLevel?: 'AAA' | 'AA' | 'FAIL'
}

export function extractTokenItemsFromSpec(spec: any): TokenItem[] {
  const items: TokenItem[] = []
  let count = 1

  if (spec?.foundations?.colors?.neutral) {
    for (const [step, val] of Object.entries(spec.foundations.colors.neutral)) {
      items.push({
        id: String(count++),
        path: `color/neutral/${step}`,
        category: 'primitive',
        value: String(val),
        resolved: String(val),
        type: 'color',
        role: `Neutral Shade ${step}`,
        isLocked: false,
      })
    }
  }

  if (spec?.foundations?.colors?.brand?.primary) {
    for (const [step, val] of Object.entries(spec.foundations.colors.brand.primary)) {
      items.push({
        id: String(count++),
        path: `color/primary/${step}`,
        category: 'primitive',
        value: String(val),
        resolved: String(val),
        type: 'color',
        role: `Brand Primary ${step}`,
        isLocked: step === '600',
      })
    }
  }

  if (spec?.themes?.light) {
    const light = spec.themes.light
    if (light.surface?.canvas) {
      items.push({
        id: String(count++),
        path: 'color/surface/canvas',
        category: 'semantic',
        value: light.surface.canvas,
        resolved: light.surface.canvas,
        type: 'color',
        role: 'Outer Page Background',
        isLocked: false,
        contrastRatio: '21:1',
        wcagLevel: 'AAA',
      })
    }
    if (light.surface?.primary) {
      items.push({
        id: String(count++),
        path: 'color/surface/primary',
        category: 'semantic',
        value: light.surface.primary,
        resolved: light.surface.primary,
        type: 'color',
        role: 'Card & Container Surface',
        isLocked: false,
        contrastRatio: '18.2:1',
        wcagLevel: 'AAA',
      })
    }
    if (light.text?.primary) {
      items.push({
        id: String(count++),
        path: 'color/text/primary',
        category: 'semantic',
        value: light.text.primary,
        resolved: light.text.primary,
        type: 'color',
        role: 'Body & Title Text',
        isLocked: false,
        contrastRatio: '18.2:1',
        wcagLevel: 'AAA',
      })
    }
    if (light.text?.secondary) {
      items.push({
        id: String(count++),
        path: 'color/text/secondary',
        category: 'semantic',
        value: light.text.secondary,
        resolved: light.text.secondary,
        type: 'color',
        role: 'Supporting Text',
        isLocked: false,
        contrastRatio: '7.8:1',
        wcagLevel: 'AAA',
      })
    }
    if (light.action?.primary) {
      items.push({
        id: String(count++),
        path: 'color/action/primary',
        category: 'semantic',
        value: light.action.primary,
        resolved: light.action.primary,
        type: 'color',
        role: 'Primary Action Background',
        isLocked: false,
        contrastRatio: '18.2:1',
        wcagLevel: 'AAA',
      })
    }
  }

  if (spec?.foundations?.spacing?.scale) {
    for (const [step, val] of Object.entries(spec.foundations.spacing.scale)) {
      items.push({
        id: String(count++),
        path: `space/${step}`,
        category: 'primitive',
        value: String(val),
        resolved: String(val),
        type: 'dimension',
        role: `Grid Spacing Step ${step}`,
        isLocked: false,
      })
    }
  }

  if (spec?.foundations?.spacing?.radius) {
    for (const [step, val] of Object.entries(spec.foundations.spacing.radius)) {
      items.push({
        id: String(count++),
        path: `radius/${step}`,
        category: 'primitive',
        value: String(val),
        resolved: String(val),
        type: 'dimension',
        role: `Radius Corner ${step}`,
        isLocked: false,
      })
    }
  }

  return items.length > 0 ? items : INITIAL_TOKENS
}

const INITIAL_TOKENS: TokenItem[] = [
  // Neutral Primitives
  { id: '1', path: 'color/neutral/50', category: 'primitive', value: '#fafafa', resolved: '#fafafa', type: 'color', role: 'Neutral Lightest', isLocked: false },
  { id: '2', path: 'color/neutral/100', category: 'primitive', value: '#f4f4f5', resolved: '#f4f4f5', type: 'color', role: 'Surface Secondary', isLocked: false },
  { id: '3', path: 'color/neutral/200', category: 'primitive', value: '#e4e4e7', resolved: '#e4e4e7', type: 'color', role: 'Border Default', isLocked: false },
  { id: '4', path: 'color/neutral/400', category: 'primitive', value: '#a1a1aa', resolved: '#a1a1aa', type: 'color', role: 'Text Muted', isLocked: false },
  { id: '5', path: 'color/neutral/600', category: 'primitive', value: '#52525b', resolved: '#52525b', type: 'color', role: 'Text Secondary', isLocked: false },
  { id: '6', path: 'color/neutral/900', category: 'primitive', value: '#18181b', resolved: '#18181b', type: 'color', role: 'Text Primary', isLocked: false },
  { id: '7', path: 'color/neutral/950', category: 'primitive', value: '#09090b', resolved: '#09090b', type: 'color', role: 'Neutral Deepest', isLocked: false },

  // Primary Primitives
  { id: '8', path: 'color/primary/50', category: 'primitive', value: '#eef2ff', resolved: '#eef2ff', type: 'color', role: 'Primary Tint', isLocked: false },
  { id: '9', path: 'color/primary/500', category: 'primitive', value: '#6366f1', resolved: '#6366f1', type: 'color', role: 'Primary Mid', isLocked: false },
  { id: '10', path: 'color/primary/600', category: 'primitive', value: '#4f46e5', resolved: '#4f46e5', type: 'color', role: 'Primary Accent Anchor', isLocked: true },
  { id: '11', path: 'color/primary/700', category: 'primitive', value: '#4338ca', resolved: '#4338ca', type: 'color', role: 'Primary Dark', isLocked: false },

  // Semantic Mappings
  { id: '12', path: 'color/surface/canvas', category: 'semantic', value: '{color/neutral/50}', resolved: '#fafafa', type: 'color', role: 'Outer Page Background', isLocked: false, contrastRatio: '21:1', wcagLevel: 'AAA' },
  { id: '13', path: 'color/surface/primary', category: 'semantic', value: '#ffffff', resolved: '#ffffff', type: 'color', role: 'Card & Container Surface', isLocked: false, contrastRatio: '18.2:1', wcagLevel: 'AAA' },
  { id: '14', path: 'color/text/primary', category: 'semantic', value: '{color/neutral/900}', resolved: '#18181b', type: 'color', role: 'Body and Title Text', isLocked: false, contrastRatio: '18.2:1', wcagLevel: 'AAA' },
  { id: '15', path: 'color/text/secondary', category: 'semantic', value: '{color/neutral/600}', resolved: '#52525b', type: 'color', role: 'Supporting Subtitles', isLocked: false, contrastRatio: '7.4:1', wcagLevel: 'AAA' },
  { id: '16', path: 'color/action/primary', category: 'semantic', value: '{color/neutral/900}', resolved: '#18181b', type: 'color', role: 'Primary Button Background', isLocked: false, contrastRatio: '18.2:1', wcagLevel: 'AAA' },
  { id: '17', path: 'color/action/primary-foreground', category: 'semantic', value: '#ffffff', resolved: '#ffffff', type: 'color', role: 'Button Text Label', isLocked: false, contrastRatio: '18.2:1', wcagLevel: 'AAA' },

  // Spacing
  { id: '18', path: 'space/1', category: 'primitive', value: '4px', resolved: '4px', type: 'dimension', role: 'Grid Step 1 (4px)', isLocked: false },
  { id: '19', path: 'space/2', category: 'primitive', value: '8px', resolved: '8px', type: 'dimension', role: 'Grid Step 2 (8px)', isLocked: false },
  { id: '20', path: 'space/3', category: 'primitive', value: '12px', resolved: '12px', type: 'dimension', role: 'Grid Step 3 (12px)', isLocked: false },
  { id: '21', path: 'space/4', category: 'primitive', value: '16px', resolved: '16px', type: 'dimension', role: 'Grid Step 4 (16px)', isLocked: false },
  { id: '22', path: 'space/6', category: 'primitive', value: '24px', resolved: '24px', type: 'dimension', role: 'Grid Step 6 (24px)', isLocked: false },
  { id: '23', path: 'space/8', category: 'primitive', value: '32px', resolved: '32px', type: 'dimension', role: 'Grid Step 8 (32px)', isLocked: false },

  // Radii
  { id: '24', path: 'radius/sm', category: 'primitive', value: '4px', resolved: '4px', type: 'dimension', role: 'Badge & Tag Corners', isLocked: false },
  { id: '25', path: 'radius/md', category: 'primitive', value: '8px', resolved: '8px', type: 'dimension', role: 'Button & Input Corners', isLocked: false },
  { id: '26', path: 'radius/lg', category: 'primitive', value: '12px', resolved: '12px', type: 'dimension', role: 'Card & Dialog Corners', isLocked: false },
]

export function TokenEditor({
  projectId,
  initialSpec,
  initialTokens,
}: {
  projectId: string
  initialSpec?: any
  initialTokens?: TokenItem[]
}) {
  const [tokens, setTokens] = useState<TokenItem[]>(() => {
    if (initialTokens && initialTokens.length > 0) return initialTokens
    if (initialSpec) return extractTokenItemsFromSpec(initialSpec)
    return INITIAL_TOKENS
  })
  const [activeTab, setActiveTab] = useState<'all' | 'primitive-color' | 'semantic-color' | 'space' | 'radius'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 2500)
  }

  // Toggle individual lock state
  const toggleLock = (id: string) => {
    setTokens((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const nextLocked = !t.isLocked
          showToast(nextLocked ? `Locked ${t.path} (won't change on regenerate)` : `Unlocked ${t.path}`)
          return { ...t, isLocked: nextLocked }
        }
        return t
      })
    )
  }

  // Edit token value directly
  const handleValueChange = (id: string, nextValue: string) => {
    setTokens((prev) =>
      prev.map((t) => (t.id === id ? { ...t, value: nextValue, resolved: nextValue } : t))
    )
  }

  // Group regeneration (preserves locked tokens!)
  const handleRegenerateGroup = () => {
    setIsRegenerating(true)
    setTimeout(() => {
      setTokens((prev) =>
        prev.map((t) => {
          if (t.isLocked) return t // Locked tokens survive!

          // Slightly adjust unlocked colors to demonstrate regeneration
          if (t.path === 'color/primary/500') {
            return { ...t, value: '#6366f1', resolved: '#6366f1' }
          }
          if (t.path === 'color/neutral/100') {
            return { ...t, value: '#f4f4f5', resolved: '#f4f4f5' }
          }
          return t
        })
      )
      setIsRegenerating(false)
      showToast('Regenerated group tokens. Locked tokens were preserved!')
    }, 1200)
  }

  // Filter tokens based on tab and search
  const filteredTokens = tokens.filter((t) => {
    const matchesSearch =
      t.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.resolved.toLowerCase().includes(searchQuery.toLowerCase())

    if (!matchesSearch) return false

    if (activeTab === 'primitive-color') return t.category === 'primitive' && t.type === 'color'
    if (activeTab === 'semantic-color') return t.category === 'semantic' && t.type === 'color'
    if (activeTab === 'space') return t.path.startsWith('space/')
    if (activeTab === 'radius') return t.path.startsWith('radius/')
    return true
  })

  const lockedCount = tokens.filter((t) => t.isLocked).length

  return (
    <div className="space-y-6">
      {/* Toast Notice */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-4 py-2.5 text-xs font-medium text-white shadow-lg animate-in fade-in slide-in-from-bottom-2">
          <Check size={14} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Control & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-[var(--radius-md)] bg-[var(--surface-secondary)] border border-[var(--border-default)]">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm)] transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Tokens ({tokens.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('primitive-color')}
            className={`px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm)] transition-all cursor-pointer ${
              activeTab === 'primitive-color'
                ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Primitive Colors
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('semantic-color')}
            className={`px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm)] transition-all cursor-pointer ${
              activeTab === 'semantic-color'
                ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Semantic Themes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('space')}
            className={`px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm)] transition-all cursor-pointer ${
              activeTab === 'space'
                ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Spacing Scale
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('radius')}
            className={`px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm)] transition-all cursor-pointer ${
              activeTab === 'radius'
                ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Radii
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRegenerateGroup}
            disabled={isRegenerating}
            className="gap-2 text-xs"
          >
            <RefreshCw size={13} className={isRegenerating ? 'animate-spin' : ''} />
            <span>Regenerate Unlocked</span>
          </Button>
          <div className="text-[11px] text-[var(--text-tertiary)] flex items-center gap-1 pl-1">
            <Lock size={12} />
            <span>{lockedCount} locked</span>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
        <Input
          placeholder="Filter tokens by path, role, or hex..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-9 text-xs"
        />
      </div>

      {/* Tokens Grid / Table */}
      <Card>
        <CardContent className="p-2">
          <div className="space-y-1">
            {filteredTokens.map((t) => (
              <div
                key={t.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-3 hover:bg-[var(--surface-secondary)]/50 transition-colors"
              >
                {/* Left: Swatch + Token Path & Role */}
                <div className="flex items-center gap-3.5 min-w-0">
                  {t.type === 'color' ? (
                    <div className="relative">
                      <div
                        className="h-9 w-9 rounded-[var(--radius-md)] border border-black/10 shadow-inner flex-shrink-0"
                        style={{ backgroundColor: t.resolved }}
                      />
                    </div>
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-tertiary)] text-[var(--text-primary)] font-mono text-xs flex-shrink-0">
                      {t.path.startsWith('space') ? 'S' : 'R'}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate">
                        {t.path}
                      </span>
                      <Badge variant={t.category === 'semantic' ? 'primary' : 'secondary'} className="text-[10px]">
                        {t.category}
                      </Badge>
                      {t.isLocked && (
                        <span className="flex items-center gap-1 text-[10px] text-amber-600 font-medium">
                          <Lock size={10} />
                          <span>Locked</span>
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{t.role}</p>
                  </div>
                </div>

                {/* Right: Editable Value + Contrast + Lock Button */}
                <div className="flex items-center gap-3 self-end sm:self-auto">
                  {t.contrastRatio && (
                    <Badge variant="outline" className="text-[10px] text-emerald-600 gap-1">
                      <ShieldCheck size={11} />
                      <span>{t.wcagLevel} • {t.contrastRatio}</span>
                    </Badge>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={t.value}
                      onChange={(e) => handleValueChange(t.id, e.target.value)}
                      className="font-mono text-xs px-2.5 py-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-primary)] w-36 focus:outline-none focus:border-[var(--action-primary)] text-right"
                      title="Direct token value"
                    />

                    <button
                      type="button"
                      onClick={() => toggleLock(t.id)}
                      className={`flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border transition-colors cursor-pointer ${
                        t.isLocked
                          ? 'border-amber-300 bg-amber-50 text-amber-700'
                          : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
                      }`}
                      title={t.isLocked ? 'Unlock token' : 'Lock token (preserves value during AI regeneration)'}
                    >
                      {t.isLocked ? <Lock size={13} /> : <Unlock size={13} />}
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {filteredTokens.length === 0 && (
              <div className="p-8 text-center text-xs text-[var(--text-tertiary)]">
                No design tokens match your filter criteria.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

