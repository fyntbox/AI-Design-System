'use client'

import * as React from 'react'
import {
  Sparkles,
  Download,
  Figma,
  CheckCircle2,
  Palette,
  Sliders,
  Cpu,
} from 'lucide-react'
import { Button, Card, Badge, Input, Textarea } from '@ds-os/ui'

export const dynamic = 'force-dynamic'

const AVAILABLE_MODELS = [
  { id: 'google/gemini-2.0-flash', name: 'Gemini 2.0 Flash (Fast & Deterministic)' },
  { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet (Deep Architectural Reasoning)' },
  { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B (Open Weights)' },
]

const COLOR_PRESETS = [
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Indigo', hex: '#6366F1' },
  { name: 'Cyan', hex: '#06B6D4' },
  { name: 'Rose', hex: '#F43F5E' },
  { name: 'Amber', hex: '#F59E0B' },
  { name: 'Neutral Dark', hex: '#18181B' },
]

export default function StudioPage() {
  const [name, setName] = React.useState('Hyperion Analytics')
  const [prompt, setPrompt] = React.useState(
    'A high-density cloud infrastructure console with dark theme, emerald status indicators, compact tables, and 4px baseline rhythm.'
  )
  const [selectedModel, setSelectedModel] = React.useState(AVAILABLE_MODELS[0]?.id || 'google/gemini-2.0-flash')
  const [primaryColor, setPrimaryColor] = React.useState('#10B981')
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [statusMessage, setStatusMessage] = React.useState('')
  const [aiReasoning, setAiReasoning] = React.useState('')
  const [isExporting, setIsExporting] = React.useState(false)
  const [isBridging, setIsBridging] = React.useState(false)

  // Handle generation via OpenRouter or local engine
  const handleGenerate = async () => {
    setIsGenerating(true)
    setStatusMessage('Synthesizing design system tokens and component specs...')
    try {
      const res = await fetch('/api/generate-system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          prompt,
          model: selectedModel,
          primaryColor,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setAiReasoning(data.aiReasoning)
        setStatusMessage(`Successfully generated system via ${data.modelUsed}!`)
      } else {
        setStatusMessage(`Error: ${data.error || 'Generation failed'}`)
      }
    } catch (e: any) {
      setStatusMessage(`Error: ${e.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // Handle standalone ZIP download
  const handleDownloadZip = async () => {
    setIsExporting(true)
    try {
      const res = await fetch('/api/export-bundle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectName: name, primaryColor }),
      })
      if (res.ok) {
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${name.toLowerCase().replace(/\s+/g, '-')}-standalone.zip`
        document.body.appendChild(a)
        a.click()
        a.remove()
      }
    } catch (e: any) {
      alert(`Export failed: ${e.message}`)
    } finally {
      setIsExporting(false)
    }
  }

  // Handle Figma Bridge command push
  const handlePushToFigma = async () => {
    setIsBridging(true)
    try {
      const res = await fetch('/api/figma-bridge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'enqueue',
          projectId: 'default',
          type: 'PUBLISH_CANVAS',
          payload: { systemName: name, primaryColor },
        }),
      })
      const data = await res.json()
      if (data.success) {
        alert('Bridge command enqueued! The Figma plugin desktop sandbox will poll and render to canvas.')
      }
    } catch (e: any) {
      alert(`Bridge error: ${e.message}`)
    } finally {
      setIsBridging(false)
    }
  }

  return (
    <div className="w-full space-y-8 pb-16">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--border-default)] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--action-primary)] text-[var(--action-primary-foreground)]">
              <Sparkles size={14} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              ADS SaaS Studio
            </h1>
            <Badge variant="default" className="text-[10px]">
              v2.0 Native
            </Badge>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            AI model routing, live token synthesizer, standalone bundler, and bidirectional Figma bridge.
          </p>
        </div>

        {/* Global Actions */}
        <div className="flex items-center gap-2.5">
          <Button
            size="sm"
            variant="outline"
            onClick={handlePushToFigma}
            disabled={isBridging}
            className="gap-2 cursor-pointer"
          >
            <Figma size={14} />
            <span>{isBridging ? 'Pushing...' : 'Push to Figma'}</span>
          </Button>

          <Button
            size="sm"
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="btn-primary-action gap-2 cursor-pointer shadow-xs"
          >
            <Download size={14} />
            <span>{isExporting ? 'Exporting...' : 'Download ZIP'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Control Panel */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 bg-[var(--surface-primary)] border border-[var(--border-default)] rounded-[var(--radius-lg,12px)] space-y-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Sliders size={16} />
              <span>System Configuration</span>
            </div>

            {/* System Name */}
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Design System Name
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Acme Enterprise"
                className="w-full text-xs"
              />
            </div>

            {/* AI Model Routing */}
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5 flex items-center justify-between">
                <span>AI Routing Model</span>
                <span className="text-[10px] text-[var(--text-tertiary)] flex items-center gap-1">
                  <Cpu size={12} /> OpenRouter Auto-Routed
                </span>
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full text-xs p-2.5 rounded-[var(--radius-sm,6px)] border border-[var(--border-default)] bg-[var(--surface-secondary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--action-primary)]"
              >
                {AVAILABLE_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Primary Brand Color Swatches */}
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Primary Brand Color
              </label>
              <div className="flex items-center gap-2 flex-wrap mb-2.5">
                {COLOR_PRESETS.map((p) => (
                  <button
                    key={p.hex}
                    type="button"
                    onClick={() => setPrimaryColor(p.hex)}
                    className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                      primaryColor === p.hex ? 'border-[var(--text-primary)] scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: p.hex }}
                    title={p.name}
                  />
                ))}
              </div>
              <Input
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                placeholder="#10B981"
                className="w-full text-xs font-mono"
              />
            </div>

            {/* Product Vision Prompt */}
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Product Vision & Archetype Prompt
              </label>
              <Textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe product vision, data density, typography..."
                className="w-full text-xs"
              />
            </div>

            {/* Trigger Button */}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="btn-primary-action w-full gap-2 cursor-pointer justify-center shadow-xs"
            >
              <Sparkles size={15} />
              <span>{isGenerating ? 'Synthesizing...' : 'Generate Design System'}</span>
            </Button>

            {statusMessage && (
              <p className="text-[11px] text-[var(--text-secondary)] flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                <span>{statusMessage}</span>
              </p>
            )}
          </Card>
        </div>

        {/* Right Live Stage & Component Preview */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 bg-[var(--surface-primary)] border border-[var(--border-default)] rounded-[var(--radius-lg,12px)] space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-4">
              <div className="flex items-center gap-2">
                <Palette size={16} className="text-[var(--text-primary)]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Live Scoped Component Stage
                </h3>
              </div>
              <span className="text-[11px] text-[var(--text-tertiary)]">
                4px Baseline Rhythm • WCAG AAA
              </span>
            </div>

            {/* Live Scoped Container */}
            <div
              className="p-8 rounded-[var(--radius-md,8px)] border border-[var(--border-default)] space-y-6 transition-colors duration-200"
              style={{
                ['--action-primary' as any]: primaryColor,
              }}
            >
              {/* Component Preview: Buttons */}
              <div className="space-y-2">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                  Interactive Actions
                </span>
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    type="button"
                    style={{ backgroundColor: primaryColor }}
                    className="min-h-[44px] min-w-[44px] px-4 rounded-[6px] text-xs font-semibold text-white shadow-xs hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    Primary Action
                  </button>
                  <Button variant="outline" size="md">
                    Secondary
                  </Button>
                  <Button variant="ghost" size="md">
                    Ghost Link
                  </Button>
                </div>
              </div>

              {/* Component Preview: Badges & Status */}
              <div className="space-y-2">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                  Status & Indicators
                </span>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Badge variant="default">Default</Badge>
                  <Badge variant="secondary">Active v2.0</Badge>
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Scoped Brand Accent
                  </span>
                </div>
              </div>

              {/* Component Preview: Form Input */}
              <div className="space-y-2 max-w-sm">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                  Form Controls
                </span>
                <Input placeholder="Search telemetry logs..." className="text-xs" />
              </div>
            </div>

            {/* AI Architectural Insights */}
            {aiReasoning && (
              <div className="p-4 rounded-[var(--radius-md,8px)] bg-[var(--surface-secondary)] border border-[var(--border-default)] space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Sparkles size={14} className="text-amber-500" />
                  <span>Model Architectural Decisions</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                  {aiReasoning}
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
