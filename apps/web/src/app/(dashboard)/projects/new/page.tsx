'use client'

import { useState } from 'react'
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Layers,
  Palette,
  SunMoon,
  Component,
  Cpu,
  Figma,
  Globe,
  Image as ImageIcon,
  FileCode2,
} from 'lucide-react'
import {
  Button,
  Input,
  Textarea,
  Label,
  Select,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '@ds-os/ui'

const PRESETS = [
  {
    id: 'minimalist',
    name: 'Clean Minimalist',
    desc: 'Subtle borders, neutral grays, high typographic contrast, generous whitespace.',
    prompt:
      'A modern B2B SaaS dashboard with a clean, minimal aesthetic. Neutral grays with a subtle slate blue accent palette, accessible typography, 8px grid, and high contrast.',
  },
  {
    id: 'devtools',
    name: 'Developer Console',
    desc: 'High data density, dark mode primary, monospace accents, compact components.',
    prompt:
      'A developer-first cloud infrastructure console with high data density, compact tables, monospaced code blocks, crisp neutral dark theme, and vibrant cyan indicators.',
  },
  {
    id: 'fintech',
    name: 'Fintech & Trading',
    desc: 'Tabular numerals, emerald/rose semantic status tokens, institutional security vibe.',
    prompt:
      'A modern wealth management & financial analytics platform. Crisp emerald green primary, neutral dark borders, clean tabular data display, and WCAG AAA compliance.',
  },
  {
    id: 'editorial',
    name: 'Modern Studio',
    desc: 'Distinct geometric type scale, warm organic neutrals, fluid micro-interactions.',
    prompt:
      'A high-end creative agency workflow suite with editorial typography, warm neutral backgrounds, refined 12px card radii, and smooth spring-based micro-interactions.',
  },
]

export default function NewProjectPage() {
  const [name, setName] = useState('Apex Design System')
  const [description, setDescription] = useState(PRESETS[0]?.prompt ?? '')
  const [selectedPreset, setSelectedPreset] = useState('minimalist')
  const [framework, setFramework] = useState('react-tailwind')
  const [colorMode, setColorMode] = useState('dual')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handlePresetClick = (preset: (typeof PRESETS)[0]) => {
    setSelectedPreset(preset.id)
    setDescription(preset.prompt)
    if (!name || name === 'Apex Design System') {
      const firstWord = preset.name.split(' ')[0] ?? 'New'
      setName(`${firstWord} Design System`)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    // Simulates project creation trigger (Phase 4 AI engine queue)
    setTimeout(() => {
      setIsSubmitting(false)
      window.location.href = '/dashboard'
    }, 1200)
  }

  return (
    <div className="mx-auto max-w-6xl pb-16">
      {/* Page Title & Intro */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
          <Sparkles size={14} className="text-amber-500" />
          <span>AI-Native Generation</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Create New Design System
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Define your product vision. OpenRouter AI transforms your prompt into canonical design tokens, themes, and production-ready components.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main Creation Form (2 columns on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Project Details Card */}
            <Card>
              <CardHeader>
                <CardTitle>System Information</CardTitle>
                <CardDescription>
                  Give your design system a recognizable title and namespace.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="project-name" required>
                    Design System Name
                  </Label>
                  <Input
                    id="project-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Acme Design System"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="framework">Target Framework</Label>
                    <Select
                      id="framework"
                      value={framework}
                      onChange={(e) => setFramework(e.target.value)}
                    >
                      <option value="react-tailwind">React 19 + Tailwind CSS v4</option>
                      <option value="nextjs">Next.js App Router</option>
                      <option value="vue">Vue 3 + Tailwind CSS</option>
                      <option value="svelte">Svelte 5</option>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="color-mode">Theme Architecture</Label>
                    <Select
                      id="color-mode"
                      value={colorMode}
                      onChange={(e) => setColorMode(e.target.value)}
                    >
                      <option value="dual">Dual Light & Dark (Auto-paired)</option>
                      <option value="light">Light Theme Only</option>
                      <option value="dark">Dark Theme Only</option>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Visual Direction & Quick Presets Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Brand & Visual Direction</CardTitle>
                    <CardDescription>
                      Describe your product aesthetic, typography hierarchy, and key accent colors.
                    </CardDescription>
                  </div>
                  <span className="text-[11px] font-medium text-[var(--text-tertiary)]">
                    Model: Kimi k2.6
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Preset Chips */}
                <div>
                  <span className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">
                    Quick Start Presets:
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePresetClick(preset)}
                        className={`flex flex-col items-start rounded-[var(--radius-md)] border p-3 text-left transition-all cursor-pointer ${
                          selectedPreset === preset.id
                            ? 'border-[var(--action-primary)] bg-[var(--surface-secondary)] ring-1 ring-[var(--action-primary)]'
                            : 'border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--surface-primary)]'
                        }`}
                      >
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {preset.name}
                        </span>
                        <span className="mt-0.5 text-[11px] text-[var(--text-secondary)] line-clamp-2">
                          {preset.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Natural Language Prompt Area */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="product-description" required>
                      Natural Language Prompt
                    </Label>
                    <span className="text-[11px] text-[var(--text-tertiary)]">
                      {description.length} characters
                    </span>
                  </div>
                  <Textarea
                    id="product-description"
                    rows={4}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value)
                      setSelectedPreset('')
                    }}
                    placeholder="Describe your product vibe, target user, primary brand colors, typography mood, and component requirements..."
                    required
                  />
                </div>
              </CardContent>
            </Card>

            {/* Submit Action */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2 text-xs text-[var(--text-tertiary)]">
                <CheckCircle2 size={14} className="text-emerald-500" />
                <span>Deterministic token contrast & naming validation guaranteed</span>
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting || !name || !description}
                className="gap-2 min-w-[220px]"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
                    <span>Orchestrating AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    <span>Generate Design System</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>

        {/* Right Info Sidebar (1 column) */}
        <div className="space-y-6">
          {/* Output Pipeline Summary Card */}
          <Card className="bg-[var(--surface-secondary)] border-[var(--border-default)]">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">
                Canonical Output Deliverables
              </CardTitle>
              <CardDescription className="text-xs">
                Generated from one single canonical specification:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded bg-[var(--surface-tertiary)] text-[var(--text-primary)]">
                  <Palette size={12} />
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    3-Level Semantic Tokens
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Primitives → Semantic mappings → Component tokens (W3C DTCG format).
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded bg-[var(--surface-tertiary)] text-[var(--text-primary)]">
                  <SunMoon size={12} />
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    Dual Light & Dark Themes
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    WCAG AA & AAA automated contrast validation.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded bg-[var(--surface-tertiary)] text-[var(--text-primary)]">
                  <Component size={12} />
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    Interactive Component Suite
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Buttons, Inputs, Dialogs, Cards with full state anatomy.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded bg-[var(--surface-tertiary)] text-[var(--text-primary)]">
                  <Cpu size={12} />
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    MCP Agent Server
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Exposes 25 tools & 8 resources to Claude Code, Cursor, and Antigravity.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded bg-[var(--surface-tertiary)] text-[var(--text-primary)]">
                  <Figma size={12} />
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    Figma Variable Sync
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Bidirectional sync with native Figma collections and modes.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Alternative Modalities Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Multi-Modal Inputs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] p-2.5 bg-[var(--surface-primary)]">
                <div className="flex items-center gap-2">
                  <Globe size={14} className="text-[var(--text-tertiary)]" />
                  <span className="font-medium text-[var(--text-secondary)]">Live URL Scan</span>
                </div>
                <Badge variant="secondary" className="text-[10px]">Ready</Badge>
              </div>

              <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] p-2.5 bg-[var(--surface-primary)]">
                <div className="flex items-center gap-2">
                  <ImageIcon size={14} className="text-[var(--text-tertiary)]" />
                  <span className="font-medium text-[var(--text-secondary)]">Screenshot Analysis</span>
                </div>
                <Badge variant="secondary" className="text-[10px]">Vision AI</Badge>
              </div>

              <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] p-2.5 bg-[var(--surface-primary)]">
                <div className="flex items-center gap-2">
                  <FileCode2 size={14} className="text-[var(--text-tertiary)]" />
                  <span className="font-medium text-[var(--text-secondary)]">Figma Token JSON</span>
                </div>
                <Badge variant="secondary" className="text-[10px]">DTCG</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
