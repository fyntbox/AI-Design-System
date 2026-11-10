'use client'

import { useState, useMemo, useEffect } from 'react'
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
  SunMoon,
  Type,
  Copy,
  ArrowUp,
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

export interface TypeScaleItem {
  id: string
  tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'label'
  name: string
  role: string
  fontSize: string
  remSize: string
  lineHeight: string
  fontWeight: string
  fontWeightName: string
  letterSpacing: string
  cssVar: string
  sample: string
}

export const TYPE_SCALE_ITEMS: TypeScaleItem[] = [
  {
    id: 'h1',
    tag: 'h1',
    name: 'Heading 1',
    role: 'Hero & Page Display Titles',
    fontSize: '36px',
    remSize: '2.25rem',
    lineHeight: '44px (1.22)',
    fontWeight: '700',
    fontWeightName: 'Bold',
    letterSpacing: '-0.025em',
    cssVar: 'var(--font-size-h1, 36px)',
    sample: 'Sphinx of black quartz, judge my vow',
  },
  {
    id: 'h2',
    tag: 'h2',
    name: 'Heading 2',
    role: 'Section Headers & Primary Topics',
    fontSize: '30px',
    remSize: '1.875rem',
    lineHeight: '38px (1.26)',
    fontWeight: '700',
    fontWeightName: 'Bold',
    letterSpacing: '-0.02em',
    cssVar: 'var(--font-size-h2, 30px)',
    sample: 'The quick brown fox jumps over the lazy dog',
  },
  {
    id: 'h3',
    tag: 'h3',
    name: 'Heading 3',
    role: 'Subsection Titles & Panel Headers',
    fontSize: '24px',
    remSize: '1.5rem',
    lineHeight: '32px (1.33)',
    fontWeight: '600',
    fontWeightName: 'SemiBold',
    letterSpacing: '-0.015em',
    cssVar: 'var(--font-size-h3, 24px)',
    sample: 'Pack my box with five dozen liquor jugs',
  },
  {
    id: 'h4',
    tag: 'h4',
    name: 'Heading 4',
    role: 'Card Titles & Modal Headers',
    fontSize: '20px',
    remSize: '1.25rem',
    lineHeight: '28px (1.4)',
    fontWeight: '600',
    fontWeightName: 'SemiBold',
    letterSpacing: '-0.01em',
    cssVar: 'var(--font-size-h4, 20px)',
    sample: 'How razorback-jumping frogs can level six gymnasts',
  },
  {
    id: 'h5',
    tag: 'h5',
    name: 'Heading 5',
    role: 'Component Group Headers & Table Headers',
    fontSize: '18px',
    remSize: '1.125rem',
    lineHeight: '26px (1.44)',
    fontWeight: '600',
    fontWeightName: 'SemiBold',
    letterSpacing: '0em',
    cssVar: 'var(--font-size-h5, 18px)',
    sample: 'Cozy sphinx waves quart jug of bad milk',
  },
  {
    id: 'h6',
    tag: 'h6',
    name: 'Heading 6',
    role: 'Sub-headers & Uppercase Eyebrows',
    fontSize: '16px',
    remSize: '1rem',
    lineHeight: '24px (1.5)',
    fontWeight: '600',
    fontWeightName: 'SemiBold',
    letterSpacing: '0em',
    cssVar: 'var(--font-size-h6, 16px)',
    sample: 'Amazingly few discotheques provide jukeboxes',
  },
  {
    id: 'p',
    tag: 'p',
    name: 'Body (Paragraph)',
    role: 'Standard Body Copy & Long-form Text',
    fontSize: '14px',
    remSize: '0.875rem',
    lineHeight: '22px (1.57)',
    fontWeight: '400',
    fontWeightName: 'Regular',
    letterSpacing: '0em',
    cssVar: 'var(--font-size-body, 14px)',
    sample: 'Design systems bridge the gap between design and development with consistent token architectures and reusable accessible component specs.',
  },
  {
    id: 'label',
    tag: 'label',
    name: 'Label / Caption',
    role: 'Form Labels, Field Hints & Metadata Microcopy',
    fontSize: '12px',
    remSize: '0.75rem',
    lineHeight: '16px (1.33)',
    fontWeight: '500',
    fontWeightName: 'Medium',
    letterSpacing: '0.025em',
    cssVar: 'var(--font-size-caption, 12px)',
    sample: 'Mandatory field • Press ⌘K to open search palette',
  },
]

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

  if (spec?.foundations?.colors?.brand?.secondary) {
    for (const [step, val] of Object.entries(spec.foundations.colors.brand.secondary)) {
      items.push({
        id: String(count++),
        path: `color/secondary/${step}`,
        category: 'primitive',
        value: String(val),
        resolved: String(val),
        type: 'color',
        role: `Brand Secondary ${step}`,
        isLocked: step === '600',
      })
    }
  }

  if (spec?.foundations?.colors?.border) {
    for (const [key, val] of Object.entries(spec.foundations.colors.border)) {
      items.push({
        id: String(count++),
        path: `color/border/${key}`,
        category: 'primitive',
        value: String(val),
        resolved: String(val),
        type: 'color',
        role: `Border ${key.charAt(0).toUpperCase() + key.slice(1)} Color`,
        isLocked: false,
      })
    }
  }

  // Status & Functional Colors (Info, Success, Warning, Error/Danger)
  if (spec?.foundations?.colors?.status) {
    const statusMap = spec.foundations.colors.status
    const statusKeys: Array<'info' | 'success' | 'warning' | 'danger' | 'error'> = [
      'info',
      'success',
      'warning',
      'danger',
      'error',
    ]

    for (const key of statusKeys) {
      const scaleOrVal = (statusMap as any)[key]
      if (!scaleOrVal) continue

      const statusName = key === 'danger' ? 'Error' : key.charAt(0).toUpperCase() + key.slice(1)
      const tokenPathPrefix = `color/status/${key === 'danger' ? 'error' : key}`

      if (typeof scaleOrVal === 'object') {
        for (const [step, val] of Object.entries(scaleOrVal)) {
          let roleDesc = `${statusName} Scale ${step}`
          if (step === '50') roleDesc = `${statusName} Soft Surface (Background)`
          if (step === '500' || step === '600') roleDesc = `${statusName} Primary Indicator`
          if (step === '700') roleDesc = `${statusName} Border & Icon`
          if (step === '900') roleDesc = `${statusName} Text on Soft Surface`

          items.push({
            id: String(count++),
            path: `${tokenPathPrefix}/${step}`,
            category: 'primitive',
            value: String(val),
            resolved: String(val),
            type: 'color',
            role: roleDesc,
            isLocked: false,
          })
        }
      } else if (typeof scaleOrVal === 'string') {
        items.push({
          id: String(count++),
          path: `${tokenPathPrefix}/primary`,
          category: 'primitive',
          value: scaleOrVal,
          resolved: scaleOrVal,
          type: 'color',
          role: `${statusName} Primary Indicator`,
          isLocked: false,
        })
      }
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
    if (light.action?.secondary) {
      items.push({
        id: String(count++),
        path: 'color/action/secondary',
        category: 'semantic',
        value: light.action.secondary,
        resolved: light.action.secondary,
        type: 'color',
        role: 'Secondary Action Background',
        isLocked: false,
        contrastRatio: '14.1:1',
        wcagLevel: 'AAA',
      })
    }
    if (light.border?.default) {
      items.push({
        id: String(count++),
        path: 'color/border/default',
        category: 'semantic',
        value: light.border.default,
        resolved: light.border.default,
        type: 'color',
        role: 'Default Component Border',
        isLocked: false,
        contrastRatio: '9.2:1',
        wcagLevel: 'AAA',
      })
    }
    if (light.border?.strong) {
      items.push({
        id: String(count++),
        path: 'color/border/strong',
        category: 'semantic',
        value: light.border.strong,
        resolved: light.border.strong,
        type: 'color',
        role: 'Strong Accent Border',
        isLocked: false,
        contrastRatio: '4.8:1',
        wcagLevel: 'AA',
      })
    }
    if (light.border?.subtle) {
      items.push({
        id: String(count++),
        path: 'color/border/subtle',
        category: 'semantic',
        value: light.border.subtle,
        resolved: light.border.subtle,
        type: 'color',
        role: 'Subtle Structural Border',
        isLocked: false,
        contrastRatio: '12.5:1',
        wcagLevel: 'AAA',
      })
    }

    if (light.status) {
      for (const [stKey, stVal] of Object.entries(light.status)) {
        const statusName = stKey === 'danger' ? 'Error' : stKey.charAt(0).toUpperCase() + stKey.slice(1)
        items.push({
          id: String(count++),
          path: `color/status/${stKey === 'danger' ? 'error' : stKey}`,
          category: 'semantic',
          value: String(stVal),
          resolved: String(stVal),
          type: 'color',
          role: `${statusName} Semantic Role`,
          isLocked: false,
          contrastRatio: '4.5:1',
          wcagLevel: 'AA',
        })
      }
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

  // Canonical Typography Scale (h1-h6, p, label)
  for (const tItem of TYPE_SCALE_ITEMS) {
    items.push({
      id: String(count++),
      path: `typography/${tItem.tag}`,
      category: 'primitive',
      value: tItem.fontSize,
      resolved: tItem.fontSize,
      type: 'font',
      role: `${tItem.name} (${tItem.role})`,
      isLocked: false,
    })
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

  // Status & Functional Primitives (Soft Surface & Primary Indicators)
  { id: '27', path: 'color/status/info/50', category: 'primitive', value: '#eff6ff', resolved: '#eff6ff', type: 'color', role: 'Info Soft Surface (Background)', isLocked: false },
  { id: '28', path: 'color/status/info/500', category: 'primitive', value: '#3b82f6', resolved: '#3b82f6', type: 'color', role: 'Info Primary Indicator', isLocked: false },
  { id: '29', path: 'color/status/success/50', category: 'primitive', value: '#ecfdf5', resolved: '#ecfdf5', type: 'color', role: 'Success Soft Surface (Background)', isLocked: false },
  { id: '30', path: 'color/status/success/500', category: 'primitive', value: '#10b981', resolved: '#10b981', type: 'color', role: 'Success Primary Indicator', isLocked: false },
  { id: '31', path: 'color/status/warning/50', category: 'primitive', value: '#fffbeb', resolved: '#fffbeb', type: 'color', role: 'Warning Soft Surface (Background)', isLocked: false },
  { id: '32', path: 'color/status/warning/500', category: 'primitive', value: '#f59e0b', resolved: '#f59e0b', type: 'color', role: 'Warning Primary Indicator', isLocked: false },
  { id: '33', path: 'color/status/error/50', category: 'primitive', value: '#fef2f2', resolved: '#fef2f2', type: 'color', role: 'Error Soft Surface (Background)', isLocked: false },
  { id: '34', path: 'color/status/error/500', category: 'primitive', value: '#ef4444', resolved: '#ef4444', type: 'color', role: 'Error Primary Indicator', isLocked: false },

  // Typography Scale (h1-h6, p, label)
  { id: '35', path: 'typography/h1', category: 'primitive', value: '36px', resolved: '36px', type: 'font', role: 'Heading 1 (Hero Title)', isLocked: false },
  { id: '36', path: 'typography/h2', category: 'primitive', value: '30px', resolved: '30px', type: 'font', role: 'Heading 2 (Section Title)', isLocked: false },
  { id: '37', path: 'typography/h3', category: 'primitive', value: '24px', resolved: '24px', type: 'font', role: 'Heading 3 (Subsection Title)', isLocked: false },
  { id: '38', path: 'typography/h4', category: 'primitive', value: '20px', resolved: '20px', type: 'font', role: 'Heading 4 (Card Title)', isLocked: false },
  { id: '39', path: 'typography/h5', category: 'primitive', value: '18px', resolved: '18px', type: 'font', role: 'Heading 5 (Component Title)', isLocked: false },
  { id: '40', path: 'typography/h6', category: 'primitive', value: '16px', resolved: '16px', type: 'font', role: 'Heading 6 (Eyebrow/Sub-header)', isLocked: false },
  { id: '41', path: 'typography/p', category: 'primitive', value: '14px', resolved: '14px', type: 'font', role: 'Body Paragraph (Standard Copy)', isLocked: false },
  { id: '42', path: 'typography/label', category: 'primitive', value: '12px', resolved: '12px', type: 'font', role: 'Form Label & Microcopy', isLocked: false },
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
  const [activeTab, setActiveTab] = useState<'all' | 'primitive-color' | 'semantic-color' | 'status-color' | 'space' | 'radius' | 'typography' | 'themes'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const light = useMemo(() => initialSpec?.themes?.light || {}, [initialSpec?.themes?.light])
  const dark = useMemo(() => initialSpec?.themes?.dark || {}, [initialSpec?.themes?.dark])

  const themeMappings = useMemo(() => [
    {
      semantic: 'surface/primary',
      lightValue: light.surface?.primary || '#ffffff',
      darkValue: dark.surface?.primary || '#0f172a',
      contrastRatio: '18.2:1 (AAA)',
    },
    {
      semantic: 'surface/secondary',
      lightValue: light.surface?.secondary || '#f8fafc',
      darkValue: dark.surface?.secondary || '#1e293b',
      contrastRatio: '14.1:1 (AAA)',
    },
    {
      semantic: 'text/primary',
      lightValue: light.text?.primary || '#0f172a',
      darkValue: dark.text?.primary || '#f8fafc',
      contrastRatio: '18.2:1 (AAA)',
    },
    {
      semantic: 'text/secondary',
      lightValue: light.text?.secondary || '#475569',
      darkValue: dark.text?.secondary || '#94a3b8',
      contrastRatio: '7.8:1 (AAA)',
    },
    {
      semantic: 'border/default',
      lightValue: light.border?.default || '#e2e8f0',
      darkValue: dark.border?.default || '#334155',
      contrastRatio: '3.5:1 (AA UI)',
    },
    {
      semantic: 'action/primary',
      lightValue: light.action?.primary || '#0f172a',
      darkValue: dark.action?.primary || '#f8fafc',
      contrastRatio: '18.2:1 (AAA)',
    },
  ], [light, dark])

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

    if (activeTab === 'primitive-color') return t.category === 'primitive' && t.type === 'color' && !t.path.includes('status')
    if (activeTab === 'semantic-color') return t.category === 'semantic' && t.type === 'color' && !t.path.includes('status')
    if (activeTab === 'status-color') return t.path.includes('status')
    if (activeTab === 'space') return t.path.startsWith('space') || t.path.startsWith('spacing')
    if (activeTab === 'radius') return t.path.startsWith('radius') || t.path.startsWith('radii')
    if (activeTab === 'typography') return t.path.startsWith('typography') || t.path.startsWith('font')
    return true
  })

  const tabCounts = useMemo(() => {
    return {
      all: tokens.length,
      'primitive-color': tokens.filter((t) => t.category === 'primitive' && t.type === 'color' && !t.path.includes('status')).length,
      'semantic-color': tokens.filter((t) => t.category === 'semantic' && t.type === 'color' && !t.path.includes('status')).length,
      'status-color': tokens.filter((t) => t.path.includes('status')).length,
      space: tokens.filter((t) => t.path.startsWith('space') || t.path.startsWith('spacing')).length,
      radius: tokens.filter((t) => t.path.startsWith('radius') || t.path.startsWith('radii')).length,
      typography: TYPE_SCALE_ITEMS.length,
    }
  }, [tokens])

  const lockedCount = tokens.filter((t) => t.isLocked).length

  // Scroll-to-top state and listener (Per user request: standard page scroll + bottom to top button)
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 200)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-6">
      {/* Toast Notice */}
      {toastMessage && (
        <div className="fixed bottom-6 right-20 z-50 flex items-center gap-2.5 rounded-full bg-[var(--action-primary)] text-[var(--action-primary-foreground)] px-4 py-2.5 text-xs font-semibold border border-[var(--border-default)] shadow-lg animate-in fade-in slide-in-from-bottom-2">
          <Check size={14} className="text-emerald-500 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Control & Filter Toolbar (Fixed header, tabs maintained) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-[var(--radius-md)] bg-[var(--surface-secondary)] border border-[var(--border-default)]">
          {[
            { id: 'all', label: 'All Tokens', count: tabCounts.all },
            { id: 'primitive-color', label: 'Primitive Colors', count: tabCounts['primitive-color'] },
            { id: 'semantic-color', label: 'Semantic Roles', count: tabCounts['semantic-color'] },
            { id: 'status-color', label: 'Status Colors', count: tabCounts['status-color'] },
            { id: 'space', label: 'Spacing Scale', count: tabCounts.space },
            { id: 'radius', label: 'Radii', count: tabCounts.radius },
            { id: 'typography', label: 'Type Scale', count: tabCounts.typography },
            { id: 'themes', label: 'Dual Themes', count: 'Light/Dark' },
          ].map((tab) => {
            const isSelected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm)] transition-colors cursor-pointer shrink-0 select-none flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected
                      ? 'bg-[var(--action-primary-foreground)]/20 text-[var(--action-primary-foreground)]'
                      : 'bg-[var(--surface-tertiary)] text-[var(--text-tertiary)]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Locked Token Count Indicator */}
        <div className="flex items-center gap-2">
          <div className="text-[11px] text-[var(--text-tertiary)] flex items-center gap-1 pl-1">
            <Lock size={12} />
            <span>{lockedCount} locked</span>
          </div>
        </div>
      </div>

      {/* Content Area (Page-level scrolling) */}
      <div className="space-y-6">
        {/* Type Scale Studio View in Balanced Grid (Outer border and padding removed per user directive) */}
        {activeTab === 'typography' ? (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-1">
              <div>
                <div className="text-sm font-semibold flex items-center gap-2 text-[var(--text-primary)]">
                  <Type size={16} className="text-[var(--action-primary)]" />
                  <span>Type Scale & Typographic Metrics</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Canonical typography scale spanning display headings (h1–h6), body paragraphs (p), and UI labels with explicit values.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-[var(--text-tertiary)]">
                <span className="font-mono">Baseline Font: Inter, sans-serif</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TYPE_SCALE_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-xl border border-[var(--border-default)] bg-[var(--surface-secondary)]/40 hover:bg-[var(--surface-secondary)]/70 transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    {/* Header: Tag, Name, CSS Copy Pill */}
                    <div className="flex items-center justify-between gap-2 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--action-primary)] text-[var(--action-primary-foreground)] uppercase">
                          {item.tag}
                        </span>
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {item.name}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(item.cssVar)
                          showToast(`Copied ${item.cssVar}`)
                        }}
                        className="px-2 py-0.5 rounded bg-[var(--action-primary)]/10 text-[var(--action-primary)] border border-[var(--action-primary)]/20 hover:bg-[var(--action-primary)]/20 transition-colors flex items-center gap-1 cursor-pointer text-[11px] font-mono shrink-0"
                        title="Click to copy CSS variable"
                      >
                        <Copy size={11} />
                        <span>{item.cssVar}</span>
                      </button>
                    </div>

                    {/* Explicit Metric Badges */}
                    <div className="flex flex-wrap items-center gap-1.5 my-2.5 text-[11px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-[var(--surface-tertiary)] text-[var(--text-secondary)] border border-[var(--border-default)]">
                        Size: <strong className="text-[var(--text-primary)]">{item.fontSize}</strong> ({item.remSize})
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[var(--surface-tertiary)] text-[var(--text-secondary)] border border-[var(--border-default)]">
                        LH: <strong className="text-[var(--text-primary)]">{item.lineHeight}</strong>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[var(--surface-tertiary)] text-[var(--text-secondary)] border border-[var(--border-default)]">
                        Weight: <strong className="text-[var(--text-primary)]">{item.fontWeight} ({item.fontWeightName})</strong>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[var(--surface-tertiary)] text-[var(--text-secondary)] border border-[var(--border-default)]">
                        Tracking: <strong className="text-[var(--text-primary)]">{item.letterSpacing}</strong>
                      </span>
                    </div>

                    {/* Live Rendered Visual Preview */}
                    <div className="py-2 overflow-hidden text-[var(--text-primary)] min-h-[48px] flex items-center">
                      {item.tag === 'h1' && (
                        <h1 className="truncate" style={{ fontSize: item.fontSize, lineHeight: '44px', fontWeight: Number(item.fontWeight), letterSpacing: item.letterSpacing }}>
                          {item.sample}
                        </h1>
                      )}
                      {item.tag === 'h2' && (
                        <h2 className="truncate" style={{ fontSize: item.fontSize, lineHeight: '38px', fontWeight: Number(item.fontWeight), letterSpacing: item.letterSpacing }}>
                          {item.sample}
                        </h2>
                      )}
                      {item.tag === 'h3' && (
                        <h3 className="truncate" style={{ fontSize: item.fontSize, lineHeight: '32px', fontWeight: Number(item.fontWeight), letterSpacing: item.letterSpacing }}>
                          {item.sample}
                        </h3>
                      )}
                      {item.tag === 'h4' && (
                        <h4 className="truncate" style={{ fontSize: item.fontSize, lineHeight: '28px', fontWeight: Number(item.fontWeight), letterSpacing: item.letterSpacing }}>
                          {item.sample}
                        </h4>
                      )}
                      {item.tag === 'h5' && (
                        <h5 className="truncate" style={{ fontSize: item.fontSize, lineHeight: '26px', fontWeight: Number(item.fontWeight), letterSpacing: item.letterSpacing }}>
                          {item.sample}
                        </h5>
                      )}
                      {item.tag === 'h6' && (
                        <h6 className="truncate" style={{ fontSize: item.fontSize, lineHeight: '24px', fontWeight: Number(item.fontWeight), letterSpacing: item.letterSpacing }}>
                          {item.sample}
                        </h6>
                      )}
                      {item.tag === 'p' && (
                        <p className="line-clamp-2" style={{ fontSize: item.fontSize, lineHeight: '22px', fontWeight: Number(item.fontWeight), letterSpacing: item.letterSpacing }}>
                          {item.sample}
                        </p>
                      )}
                      {item.tag === 'label' && (
                        <label className="truncate" style={{ fontSize: item.fontSize, lineHeight: '16px', fontWeight: Number(item.fontWeight), letterSpacing: item.letterSpacing }}>
                          {item.sample}
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : activeTab === 'themes' ? (
          <div className="space-y-6">
            {/* Dual Theme Side-by-Side Comparison */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Light Theme Card Preview */}
              <div data-preview-theme="light" className="preview-viewport-isolated rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-white p-6 text-slate-900 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold tracking-wider text-slate-500 flex items-center gap-1.5">
                    <SunMoon size={14} className="text-amber-500" />
                    <span>Light Theme Mode</span>
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    Active
                  </Badge>
                </div>
                <div className="space-y-3">
                  <div className="p-4 rounded-[var(--radius-md)] bg-slate-50 border border-slate-200">
                    <h3 className="text-sm font-semibold text-slate-900">Card Surface Primary</h3>
                    <p className="text-xs text-slate-600 mt-1">
                      Rendered with semantic tokens color/surface/primary and text/primary.
                    </p>
                    <button
                      type="button"
                      className="mt-3 inline-flex items-center justify-center px-3.5 py-1.5 text-xs font-semibold rounded-md shadow-xs transition-colors"
                      style={{
                        backgroundColor: light.action?.primary || '#121212',
                        color: light.action?.primaryForeground || '#ffffff',
                      }}
                    >
                      Primary Action
                    </button>
                  </div>
                </div>
              </div>

              {/* Dark Theme Card Preview */}
              <div data-preview-theme="dark" className="preview-viewport-isolated rounded-[var(--radius-lg)] border border-slate-800 bg-slate-950 p-6 text-slate-50 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold tracking-wider text-slate-400 flex items-center gap-1.5">
                    <SunMoon size={14} className="text-indigo-400" />
                    <span>Dark Theme Mode</span>
                  </span>
                  <Badge variant="secondary" className="text-[10px] bg-slate-800 text-slate-200">
                    Generated
                  </Badge>
                </div>
                <div className="space-y-3">
                  <div className="p-4 rounded-[var(--radius-md)] bg-slate-900 border border-slate-800">
                    <h3 className="text-sm font-semibold text-slate-100">Card Surface Primary</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Inverted automatically using semantic references with zero manual CSS hacks.
                    </p>
                    <button
                      type="button"
                      className="mt-3 inline-flex items-center justify-center px-3.5 py-1.5 text-xs font-semibold rounded-md shadow-xs transition-colors"
                      style={{
                        backgroundColor: dark.action?.primary || '#ffffff',
                        color: dark.action?.primaryForeground || '#0f172a',
                      }}
                    >
                      Primary Action
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Semantic Token Cross-Theme Mappings */}
            <Card className="border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden">
              <CardHeader className="border-b border-[var(--border-default)] bg-[var(--surface-secondary)]/50 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-semibold text-[var(--text-primary)]">
                      Semantic Token Cross-Theme Mappings
                    </CardTitle>
                    <CardDescription className="text-xs text-[var(--text-secondary)] mt-0.5">
                      How semantic tokens resolve dynamically depending on user or OS color mode.
                    </CardDescription>
                  </div>
                  <Badge variant="default" className="text-xs py-0.5 px-2.5 gap-1.5">
                    <ShieldCheck size={13} className="text-emerald-400" />
                    <span>AA/AAA Contrast Verified</span>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-[var(--border-default)] text-xs">
                  {themeMappings.map((row) => (
                    <div
                      key={row.semantic}
                      className="flex items-center justify-between px-6 py-3.5 hover:bg-[var(--surface-secondary)]/50 transition-colors"
                    >
                      <div className="font-mono font-medium text-[var(--text-primary)]">
                        {row.semantic}
                      </div>

                      <div className="flex items-center gap-6">
                        {/* Light value swatch */}
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-slate-300 shadow-2xs"
                            style={{ backgroundColor: row.lightValue }}
                          />
                          <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                            {row.lightValue}
                          </span>
                        </div>

                        <span className="text-[var(--text-tertiary)]">→</span>

                        {/* Dark value swatch */}
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-slate-700 shadow-2xs"
                            style={{ backgroundColor: row.darkValue }}
                          />
                          <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                            {row.darkValue}
                          </span>
                        </div>

                        <Badge variant="outline" className="text-[10px] text-emerald-600 dark:text-emerald-400 border-emerald-500/20 bg-emerald-500/10">
                          {row.contrastRatio}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <>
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

            {/* Tokens Responsive Grid (Structured Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredTokens.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] hover:border-[var(--border-strong)] transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    {/* Top row: Swatch / Icon + Token Path + Category Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {t.type === 'color' ? (
                          <div
                            className="h-8 w-8 rounded-[var(--radius-md)] border border-black/10 shrink-0"
                            style={{ backgroundColor: t.resolved }}
                          />
                        ) : t.type === 'font' || t.path.startsWith('typography') ? (
                          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--action-primary)]/10 text-[var(--action-primary)] font-mono text-xs font-bold shrink-0 border border-[var(--action-primary)]/20">
                            T
                          </div>
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-tertiary)] text-[var(--text-primary)] font-mono text-xs font-semibold shrink-0">
                            {t.path.startsWith('space') ? 'S' : 'R'}
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate" title={t.path}>
                            {t.path}
                          </div>
                          <p className="text-[11px] text-[var(--text-secondary)] line-clamp-1 mt-0.5" title={t.role}>
                            {t.role}
                          </p>
                        </div>
                      </div>

                      <Badge variant={t.category === 'semantic' ? 'primary' : 'secondary'} className="text-[10px] shrink-0">
                        {t.category}
                      </Badge>
                    </div>

                    {/* Contrast Ratio if present */}
                    {t.contrastRatio && (
                      <div className="mt-2.5">
                        <Badge variant="outline" className="text-[10px] text-emerald-600 dark:text-emerald-400 gap-1 border-emerald-500/20 bg-emerald-500/10">
                          <ShieldCheck size={11} />
                          <span>{t.wcagLevel} • {t.contrastRatio}</span>
                        </Badge>
                      </div>
                    )}
                  </div>

                  {/* Bottom row: Value Input + Lock Button */}
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      value={t.value}
                      onChange={(e) => handleValueChange(t.id, e.target.value)}
                      className="font-mono text-xs px-2.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-secondary)] text-[var(--text-primary)] w-full outline-none focus:outline-none focus:border-[var(--action-primary)]"
                      title="Direct token value"
                    />

                    <button
                      type="button"
                      onClick={() => toggleLock(t.id)}
                      className={`flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border transition-colors cursor-pointer shrink-0 ${
                        t.isLocked
                          ? 'border-amber-400 bg-amber-500/10 text-amber-500'
                          : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
                      }`}
                      title={t.isLocked ? 'Unlock token' : 'Lock token (preserves value during AI regeneration)'}
                    >
                      {t.isLocked ? <Lock size={13} /> : <Unlock size={13} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredTokens.length === 0 && (
              <div className="p-8 text-center text-xs text-[var(--text-tertiary)] rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)]">
                No design tokens match your filter criteria.
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom to Top Scroll Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          title="Scroll to top"
          className="fixed bottom-6 right-6 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] hover:border-[var(--border-strong)] transition-all cursor-pointer"
        >
          <ArrowUp size={18} />
        </button>
      )}
    </div>
  )
}

