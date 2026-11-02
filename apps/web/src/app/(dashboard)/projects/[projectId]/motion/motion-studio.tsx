'use client'

import React, { useState, useMemo } from 'react'
import {
  MousePointerClick,
  Sparkles,
  SlidersHorizontal,
  Play,
  RotateCcw,
  Copy,
  Check,
  ShieldCheck,
  Code2,
  Layers,
  Save,
  Loader2,
  RefreshCw,
  Eye,
  Zap,
  Sun,
  Moon,
} from 'lucide-react'
import {
  Button,
  Input,
  NumberInput,
  Textarea,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '@ds-os/ui'
import type {
  MotionFoundations,
  MotionSpecification,
  MotionSpringPreset,
} from '@ds-os/design-core'

export interface MotionStudioProps {
  projectId: string
  initialMotion: MotionFoundations
}

export function MotionStudio({ projectId, initialMotion }: MotionStudioProps) {
  const [motion, setMotion] = useState<MotionFoundations>(initialMotion)
  const [selectedSpecName, setSelectedSpecName] = useState<string>(
    initialMotion.specifications?.[0]?.name ?? 'button-hover-scale'
  )

  // Dual theme preview mode: 'light' | 'dark'
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light')

  // Simulation controls
  const [isPlaying, setIsPlaying] = useState(false)
  const [isTriggered, setIsTriggered] = useState(false)
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false)

  const fallbackSpec: MotionSpecification = {
    name: 'button-hover-scale',
    componentName: 'Button',
    trigger: 'hover',
    initial: { scale: 1, opacity: 1 },
    animate: { scale: 1.02, opacity: 1 },
    exit: { scale: 1, opacity: 1 },
    duration: '150ms',
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    spring: { stiffness: 240, damping: 26, mass: 0.8 },
    reducedMotion: {
      disabled: false,
      fallbackAnimation: { opacity: 0.95 },
    },
  }

  // Interactive slider controls for the active spec
  const activeSpec = useMemo(() => {
    return (
      motion.specifications?.find((s) => s.name === selectedSpecName) ||
      motion.specifications?.[0] ||
      fallbackSpec
    )
  }, [motion, selectedSpecName])

  // Local state for tunable physics
  const [tuningDuration, setTuningDuration] = useState<number>(() => {
    const raw = String(activeSpec?.duration || '150ms').replace('ms', '')
    return Number(raw) || 150
  })

  const [tuningStiffness, setTuningStiffness] = useState<number>(() => {
    return activeSpec?.spring?.stiffness || 200
  })

  const [tuningDamping, setTuningDamping] = useState<number>(() => {
    return activeSpec?.spring?.damping || 22
  })

  const [tuningMass, setTuningMass] = useState<number>(() => {
    return activeSpec?.spring?.mass || 1
  })

  // Code export tabs: 'css-transition' | 'css-keyframes' | 'react-motion' | 'reduced-motion'
  const [codeTab, setCodeTab] = useState<
    'css-transition' | 'css-keyframes' | 'react-motion' | 'reduced-motion'
  >('css-transition')
  const [copiedCode, setCopiedCode] = useState(false)

  // Persistence state
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // AI regeneration state
  const [regenInstructions, setRegenInstructions] = useState('')
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [regenMessage, setRegenMessage] = useState('')

  // Handle switching active specification
  const handleSelectSpec = (spec: MotionSpecification) => {
    setSelectedSpecName(spec.name)
    setIsTriggered(false)
    const durRaw = String(spec.duration || '150ms').replace('ms', '')
    setTuningDuration(Number(durRaw) || 150)
    setTuningStiffness(spec.spring?.stiffness || 200)
    setTuningDamping(spec.spring?.damping || 22)
    setTuningMass(spec.spring?.mass || 1)
    setSaveSuccess(false)
    setRegenMessage('')
  }

  // Trigger animation replay
  const handleTriggerPlay = () => {
    setIsPlaying(true)
    setIsTriggered(true)
    setTimeout(() => {
      setIsPlaying(false)
    }, tuningDuration + 100)
  }

  const handleReset = () => {
    setIsTriggered(false)
    setIsPlaying(false)
  }

  // Save tuned physics to backend
  const handleSavePhysics = async () => {
    setIsSaving(true)
    setSaveSuccess(false)

    try {
      const updatedUpdates: Partial<MotionSpecification> = {
        duration: `${tuningDuration}ms`,
        spring: {
          stiffness: tuningStiffness,
          damping: tuningDamping,
          mass: tuningMass,
        },
      }

      const res = await fetch(`/api/v1/projects/${projectId}/motion`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          specName: activeSpec.name,
          updates: updatedUpdates,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setMotion(data.motion)
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 2500)
      }
    } catch (err) {
      console.error('Failed to save motion updates:', err)
    } finally {
      setIsSaving(false)
    }
  }

  // Handle AI Motion Regeneration
  const handleRegenerateMotion = async () => {
    setIsRegenerating(true)
    setRegenMessage('AI generating micro-interaction physics...')

    try {
      const res = await fetch(`/api/v1/projects/${projectId}/motion/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          componentName: activeSpec.componentName || 'Button',
          trigger: activeSpec.trigger,
          instructions: regenInstructions || 'Create an organic, responsive spring micro-interaction',
        }),
      })

      if (res.ok) {
        const data = await res.json()
        if (data.spec) {
          handleSelectSpec(data.spec)
        }
        setRegenMessage(`Regenerated via ${data.model || 'DeepSeek V4.1 Flash'} (${data.latencyMs}ms)`)
        setTimeout(() => setRegenMessage(''), 4000)
      }
    } catch (err: any) {
      setRegenMessage(`Error: ${err.message}`)
    } finally {
      setIsRegenerating(false)
    }
  }

  // Code snippets generation
  const generatedCode = useMemo(() => {
    const comp = activeSpec.componentName || 'Component'
    const dur = `${tuningDuration}ms`
    const ease = activeSpec.easing || 'cubic-bezier(0, 0, 0.2, 1)'

    switch (codeTab) {
      case 'css-transition':
        return `/* CSS Transition for ${comp} (${activeSpec.trigger}) */
.ds-${comp.toLowerCase()} {
  transition: transform ${dur} ${ease},
              opacity ${dur} ${ease};
  will-change: transform, opacity;
}

.ds-${comp.toLowerCase()}:${activeSpec.trigger === 'click' ? 'active' : activeSpec.trigger} {
  transform: scale(${activeSpec.animate?.scale ?? 1}) translate(${activeSpec.animate?.x ?? 0}, ${activeSpec.animate?.y ?? 0}px);
  opacity: ${activeSpec.animate?.opacity ?? 1};
}`

      case 'css-keyframes':
        return `@keyframes ${activeSpec.name} {
  from {
    opacity: ${activeSpec.initial?.opacity ?? 1};
    transform: scale(${activeSpec.initial?.scale ?? 1}) translateY(${activeSpec.initial?.y ?? 0}px);
  }
  to {
    opacity: ${activeSpec.animate?.opacity ?? 1};
    transform: scale(${activeSpec.animate?.scale ?? 1}) translateY(${activeSpec.animate?.y ?? 0}px);
  }
}

.animate-${activeSpec.name} {
  animation: ${activeSpec.name} ${dur} ${ease} forwards;
}`

      case 'react-motion':
        return `import { motion } from 'motion/react';

export function Animated${comp}() {
  return (
    <motion.div
      initial={${JSON.stringify(activeSpec.initial || { opacity: 1, scale: 1 })}}
      animate={${JSON.stringify(activeSpec.animate || { opacity: 1, scale: 1 })}}
      transition={{
        type: 'spring',
        stiffness: ${tuningStiffness},
        damping: ${tuningDamping},
        mass: ${tuningMass},
      }}
    >
      {/* Component content */}
    </motion.div>
  );
}`

      case 'reduced-motion':
        return `/* Mandatory Accessible Reduced Motion */
@media (prefers-reduced-motion: reduce) {
  .ds-${comp.toLowerCase()},
  .animate-${activeSpec.name} {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    transform: none !important;
    opacity: ${activeSpec.reducedMotion?.fallbackAnimation?.opacity ?? 1} !important;
  }
}`
    }
  }, [activeSpec, tuningDuration, tuningStiffness, tuningDamping, tuningMass, codeTab])

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  // Dynamic preview style applied to the animated element
  const dynamicTransformStyle = useMemo(() => {
    if (simulateReducedMotion) {
      return {
        transition: 'opacity 50ms linear',
        opacity: isTriggered ? activeSpec.reducedMotion?.fallbackAnimation?.opacity ?? 1 : 1,
        transform: 'none',
      }
    }

    const ease = activeSpec.easing || 'cubic-bezier(0, 0, 0.2, 1)'
    const dur = `${tuningDuration}ms`

    let transform = 'scale(1) translate(0px, 0px)'
    let opacity = 1

    if (isTriggered) {
      const s = activeSpec.animate?.scale ?? 1
      const x = activeSpec.animate?.x ?? 0
      const y = activeSpec.animate?.y ?? 0
      const xStr = typeof x === 'number' ? `${x}px` : x
      const yStr = typeof y === 'number' ? `${y}px` : y
      transform = `scale(${s}) translate(${xStr}, ${yStr})`
      opacity = activeSpec.animate?.opacity ?? 1
    }

    return {
      transition: `transform ${dur} ${ease}, opacity ${dur} ${ease}`,
      transform,
      opacity,
    }
  }, [simulateReducedMotion, isTriggered, activeSpec, tuningDuration])

  return (
    <div className="mx-auto max-w-7xl pb-16 space-y-6">
      {/* Studio Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold  tracking-wider text-[var(--text-tertiary)]">
            <MousePointerClick size={14} />
            <span>Phase 6 — Motion Studio</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Micro-Interactions & Spring Physics
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Design physics-based transitions and spring curves with mandatory WCAG reduced-motion fallbacks. Export to CSS and React Motion.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Dual Theme Switcher (PRD §7.1) */}
          <div className="flex items-center rounded-lg border border-[var(--border-default)] p-0.5 bg-[var(--surface-secondary)] text-xs">
            <button
              type="button"
              onClick={() => setPreviewTheme('light')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${previewTheme === 'light'
                  ? 'bg-[var(--action-primary)] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
            >
              <Sun size={12} />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewTheme('dark')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${previewTheme === 'dark'
                  ? 'bg-[var(--action-primary)] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
            >
              <Moon size={12} />
              <span>Dark</span>
            </button>
          </div>

          {/* Reduced Motion Toggle Badge */}
          <button
            type="button"
            onClick={() => setSimulateReducedMotion(!simulateReducedMotion)}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${simulateReducedMotion
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
          >
            <ShieldCheck size={14} className={simulateReducedMotion ? 'text-emerald-600' : 'text-[var(--text-tertiary)]'} />
            <span>Reduced Motion: {simulateReducedMotion ? 'Simulated (Safe)' : 'Standard'}</span>
          </button>
        </div>
      </div>

      {/* Motion Token Foundational Scales Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Durations Scale Card */}
        <Card className="p-4 border-[var(--border-default)] bg-[var(--surface-primary)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold  tracking-wider text-[var(--text-tertiary)]">
              Duration Tokens
            </span>
            <Badge variant="outline" className="text-[10px]">
              Time Scale
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {Object.entries(motion.durations).map(([k, v]) => (
              <div key={k} className="rounded border border-[var(--border-default)] p-2 bg-[var(--surface-secondary)]">
                <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)] block">
                  {k}
                </span>
                <span className="text-[10px] text-[var(--text-tertiary)] font-mono">{v}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Easing Curves Card */}
        <Card className="p-4 border-[var(--border-default)] bg-[var(--surface-primary)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold  tracking-wider text-[var(--text-tertiary)]">
              Easing Curves
            </span>
            <Badge variant="outline" className="text-[10px]">
              Cubic-Bezier
            </Badge>
          </div>
          <div className="space-y-1.5 text-xs">
            {Object.entries(motion.easings).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between rounded border border-[var(--border-default)] px-2 py-1 bg-[var(--surface-secondary)]">
                <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                  {k}
                </span>
                <span className="text-[10px] text-[var(--text-tertiary)] font-mono truncate max-w-[130px]">
                  {v}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Springs Card */}
        <Card className="p-4 border-[var(--border-default)] bg-[var(--surface-primary)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold  tracking-wider text-[var(--text-tertiary)]">
              Spring Physics
            </span>
            <Badge variant="outline" className="text-[10px]">
              Mass • Stiffness
            </Badge>
          </div>
          <div className="space-y-1.5 text-xs">
            {Object.entries(motion.springs).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between rounded border border-[var(--border-default)] px-2 py-1 bg-[var(--surface-secondary)]">
                <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)] capitalize">
                  {k}
                </span>
                <span className="text-[10px] text-[var(--text-tertiary)] font-mono">
                  k:{v.stiffness} • d:{v.damping} • m:{v.mass}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* 3-Column Motion Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ============================================================
            COLUMN 1: Micro-Interactions Selector (3 cols)
            ============================================================ */}
        <div className="lg:col-span-3 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold  tracking-wider text-[var(--text-tertiary)]">
              Interaction Presets ({motion.specifications?.length || 0})
            </span>
          </div>

          <div className="max-h-[640px] overflow-y-auto space-y-1.5 pr-1 rounded-[var(--radius-lg)] border border-[var(--border-default)] p-2 bg-[var(--surface-primary)]">
            {(motion.specifications || []).map((spec) => {
              const isSelected = spec.name === activeSpec.name
              return (
                <button
                  key={spec.name}
                  type="button"
                  onClick={() => handleSelectSpec(spec)}
                  className={`w-full text-left rounded-[var(--radius-md)] p-2.5 transition-all cursor-pointer ${isSelected
                      ? 'border border-[var(--action-primary)] bg-[var(--surface-secondary)] shadow-xs'
                      : 'border border-transparent hover:border-[var(--border-default)] hover:bg-[var(--surface-secondary)]'
                    }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-xs text-[var(--text-primary)] font-mono">
                      {spec.name}
                    </span>
                    <Badge variant="outline" className="text-[9px]  font-mono">
                      {spec.trigger}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                    <span>Component: {spec.componentName || 'UI'}</span>
                    <span className="font-mono text-[10px] text-[var(--text-tertiary)]">
                      {spec.duration}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* ============================================================
            COLUMN 2: Live Motion Playground Canvas (5 cols)
            ============================================================ */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border-[var(--border-default)] overflow-hidden">
            <CardHeader className="bg-[var(--surface-primary)] pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base font-mono">{activeSpec.name}</CardTitle>
                    <Badge variant="secondary" className="text-[10px] font-mono ">
                      {activeSpec.trigger}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs mt-0.5">
                    Target: {activeSpec?.componentName || 'Button'} • Spring ({tuningStiffness} stiffness, {tuningDamping} damping)
                  </CardDescription>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleReset}
                    className="h-7 px-2.5 text-xs gap-1"
                    title="Reset to initial state"
                  >
                    <RotateCcw size={12} />
                    <span>Reset</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleTriggerPlay}
                    disabled={isPlaying}
                    className="h-7 px-3 text-xs gap-1.5"
                  >
                    <Play size={12} />
                    <span>Trigger</span>
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4">
              {/* INTERACTIVE STAGE CANVAS */}
              <div
                className={`relative flex min-h-[300px] flex-col items-center justify-center rounded-[var(--radius-lg)] border p-8 transition-colors ${
                  previewTheme === 'dark'
                    ? 'border-neutral-800 bg-neutral-950 text-neutral-100 shadow-inner'
                    : 'border-[var(--border-default)] bg-gradient-to-b from-[var(--surface-primary)] to-[var(--surface-secondary)] text-[var(--text-primary)]'
                }`}
              >
                {/* Visual Target Container */}
                <div
                  style={dynamicTransformStyle}
                  className="cursor-pointer select-none"
                  onClick={handleTriggerPlay}
                  onMouseEnter={() => activeSpec.trigger === 'hover' && setIsTriggered(true)}
                  onMouseLeave={() => activeSpec.trigger === 'hover' && setIsTriggered(false)}
                >
                  <RenderMotionTarget
                    componentName={activeSpec.componentName || 'Button'}
                    isTriggered={isTriggered}
                    theme={previewTheme}
                  />
                </div>

                {/* Physics State Indicators */}
                <div
                  className={`absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono pt-2 ${
                    previewTheme === 'dark' ? 'text-neutral-400' : 'text-[var(--text-tertiary)]'
                  }`}
                >
                  <span>State: {isTriggered ? 'ANIMATED / ACTIVE' : 'INITIAL'}</span>
                  <span>Duration: {tuningDuration}ms</span>
                  <span>
                    Mode: {previewTheme.toUpperCase()} • Reduced Motion: {simulateReducedMotion ? 'ACTIVE' : 'OFF'}
                  </span>
                </div>
              </div>

              {/* Tunable Physics Sliders Box */}
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 bg-[var(--surface-secondary)] text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[11px]  tracking-wider text-[var(--text-secondary)]">
                    Real-Time Physics Tuning
                  </span>
                  <span className="text-[10px] text-[var(--text-tertiary)] font-mono">
                    Instant Preview
                  </span>
                </div>

                {/* Duration Stepper & Slider */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)] font-medium">Duration</span>
                    <NumberInput
                      value={tuningDuration}
                      onChange={(val) => setTuningDuration(Number(String(val).replace(/\D/g, '')) || 50)}
                      min={50}
                      max={800}
                      step={10}
                      unit="ms"
                      size="sm"
                      className="w-24"
                    />
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="800"
                    step="10"
                    value={tuningDuration}
                    onChange={(e) => setTuningDuration(Number(e.target.value))}
                    className="w-full accent-[var(--action-primary)] cursor-pointer"
                  />
                </div>

                {/* Stiffness Stepper & Slider */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)] font-medium">Spring Stiffness</span>
                    <NumberInput
                      value={tuningStiffness}
                      onChange={(val) => setTuningStiffness(Number(String(val).replace(/\D/g, '')) || 50)}
                      min={50}
                      max={450}
                      step={5}
                      size="sm"
                      className="w-20"
                    />
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="450"
                    step="5"
                    value={tuningStiffness}
                    onChange={(e) => setTuningStiffness(Number(e.target.value))}
                    className="w-full accent-[var(--action-primary)] cursor-pointer"
                  />
                </div>

                {/* Damping Stepper & Slider */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)] font-medium">Spring Damping</span>
                    <NumberInput
                      value={tuningDamping}
                      onChange={(val) => setTuningDamping(Number(String(val).replace(/\D/g, '')) || 5)}
                      min={5}
                      max={50}
                      step={1}
                      size="sm"
                      className="w-20"
                    />
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="1"
                    value={tuningDamping}
                    onChange={(e) => setTuningDamping(Number(e.target.value))}
                    className="w-full accent-[var(--action-primary)] cursor-pointer"
                  />
                </div>

                {/* Save Physics Button */}
                <Button
                  type="button"
                  onClick={handleSavePhysics}
                  disabled={isSaving}
                  className="w-full mt-2 h-8 text-xs gap-1.5"
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Saving to Canonical Spec...</span>
                    </>
                  ) : saveSuccess ? (
                    <>
                      <Check size={13} className="text-emerald-400" />
                      <span>Saved Physics Updated!</span>
                    </>
                  ) : (
                    <>
                      <Save size={13} />
                      <span>Save Physics to Canonical Model</span>
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ============================================================
            COLUMN 3: Code Export & AI Generation (4 cols)
            ============================================================ */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="border-[var(--border-default)]">
            <CardHeader className="bg-[var(--surface-primary)] pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xs font-semibold  tracking-wider text-[var(--text-secondary)]">
                    Code Generation & Export
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Zero-dependency CSS & React Motion implementations
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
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

              {/* Code Format Tabs */}
              <div className="flex gap-1 pt-2">
                <button
                  type="button"
                  onClick={() => setCodeTab('css-transition')}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${codeTab === 'css-transition'
                      ? 'bg-[var(--action-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                >
                  CSS
                </button>
                <button
                  type="button"
                  onClick={() => setCodeTab('css-keyframes')}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${codeTab === 'css-keyframes'
                      ? 'bg-[var(--action-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                >
                  Keyframes
                </button>
                <button
                  type="button"
                  onClick={() => setCodeTab('react-motion')}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${codeTab === 'react-motion'
                      ? 'bg-[var(--action-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                >
                  React Motion
                </button>
                <button
                  type="button"
                  onClick={() => setCodeTab('reduced-motion')}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${codeTab === 'reduced-motion'
                      ? 'bg-[var(--action-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                >
                  Reduced Motion
                </button>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-neutral-900 p-3 text-[11px] font-mono text-neutral-100 overflow-x-auto max-h-[260px]">
                <pre>
                  <code>{generatedCode}</code>
                </pre>
              </div>

              {/* AI Micro-Interaction Generator Section */}
              <div className="pt-3 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold  tracking-wider text-[var(--text-tertiary)] block">
                      AI Micro-Interaction Generator
                    </span>
                    <span className="text-[10px] text-[var(--text-secondary)]">
                      DeepSeek V4.1 Flash Physics Engine
                    </span>
                  </div>
                  <Sparkles size={14} className="text-amber-500" />
                </div>

                <Textarea
                  rows={3}
                  value={regenInstructions}
                  onChange={(e) => setRegenInstructions(e.target.value)}
                  placeholder="e.g. Create a smooth spring deceleration with subtle vertical entrance..."
                  className="text-xs"
                />

                <Button
                  type="button"
                  onClick={handleRegenerateMotion}
                  disabled={isRegenerating}
                  className="w-full h-8 text-xs gap-1.5"
                >
                  {isRegenerating ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Generating Physics...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw size={13} />
                      <span>Regenerate Physics</span>
                    </>
                  )}
                </Button>

                {regenMessage && (
                  <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    {regenMessage}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

/**
 * Visual Mock Representation for Active Motion Target
 * Fully Theme-Based with AAA contrast for both Light and Dark modes
 */
function RenderMotionTarget({
  componentName,
  isTriggered,
  theme = 'light',
}: {
  componentName: string
  isTriggered: boolean
  theme?: 'light' | 'dark'
}) {
  const isDark = theme === 'dark'

  switch (componentName) {
    case 'Dialog':
      return isDark ? (
        <div className="w-68 rounded-[var(--radius-lg)] border border-neutral-700 bg-neutral-900 p-5 shadow-2xl space-y-3 text-neutral-100">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-white">Confirm Action</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </div>
          <p className="text-[11px] text-neutral-400 leading-relaxed">
            Modal reveal spring micro-interaction with realistic mass and deceleration.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <span className="px-2.5 py-1 text-[11px] rounded bg-neutral-800 text-neutral-300 border border-neutral-700 font-medium cursor-pointer">
              Cancel
            </span>
            <span className="px-3 py-1 text-[11px] rounded bg-white text-neutral-900 font-semibold shadow-xs cursor-pointer">
              Confirm
            </span>
          </div>
        </div>
      ) : (
        <div className="w-68 rounded-[var(--radius-lg)] border border-slate-200 bg-white p-5 shadow-xl space-y-3 text-slate-900">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-900">Confirm Action</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Modal reveal spring micro-interaction with realistic mass and deceleration.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <span className="px-2.5 py-1 text-[11px] rounded bg-slate-100 text-slate-700 border border-slate-200 font-medium cursor-pointer">
              Cancel
            </span>
            <span className="px-3 py-1 text-[11px] rounded bg-[#121212] text-white font-semibold shadow-xs cursor-pointer">
              Confirm
            </span>
          </div>
        </div>
      )

    case 'Drawer':
      return isDark ? (
        <div className="w-56 h-48 rounded-l-[var(--radius-lg)] border border-neutral-700 bg-neutral-900 p-4 shadow-2xl space-y-2 text-neutral-100">
          <span className="font-bold text-xs text-white block">Side Panel Drawer</span>
          <p className="text-[10px] text-neutral-400 leading-relaxed">Smooth edge reveal animation.</p>
        </div>
      ) : (
        <div className="w-56 h-48 rounded-l-[var(--radius-lg)] border border-slate-200 bg-white p-4 shadow-xl space-y-2 text-slate-900">
          <span className="font-bold text-xs text-slate-900 block">Side Panel Drawer</span>
          <p className="text-[10px] text-slate-600 leading-relaxed">Smooth edge reveal animation.</p>
        </div>
      )

    case 'Card':
      return isDark ? (
        <div className="w-64 rounded-[var(--radius-lg)] border border-neutral-700 bg-neutral-900 p-5 shadow-xl space-y-2 text-neutral-100">
          <span className="font-semibold text-xs text-white block">Hover Lift Card</span>
          <p className="text-[11px] text-neutral-400 leading-relaxed">
            Subtle elevation change and shadow scaling.
          </p>
        </div>
      ) : (
        <div className="w-64 rounded-[var(--radius-lg)] border border-slate-200 bg-white p-5 shadow-lg space-y-2 text-slate-900">
          <span className="font-semibold text-xs text-slate-900 block">Hover Lift Card</span>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Subtle elevation change and shadow scaling.
          </p>
        </div>
      )

    case 'Tooltip':
      return isDark ? (
        <div className="rounded-[var(--radius-md)] border border-neutral-700 bg-neutral-800 px-3 py-1.5 text-xs text-white shadow-xl font-medium">
          <span>Tooltip pop & fade</span>
        </div>
      ) : (
        <div className="rounded-[var(--radius-md)] border border-neutral-800 bg-[#121212] px-3 py-1.5 text-xs text-white shadow-lg font-medium">
          <span>Tooltip pop & fade</span>
        </div>
      )

    case 'Switch':
      return isDark ? (
        <div
          className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors p-0.5 cursor-pointer ${
            isTriggered ? 'bg-white' : 'bg-neutral-800 border border-neutral-700'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full shadow-md transition-transform duration-200 ${
              isTriggered ? 'translate-x-5 bg-neutral-900' : 'translate-x-0 bg-neutral-400'
            }`}
          />
        </div>
      ) : (
        <div
          className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors p-0.5 cursor-pointer ${
            isTriggered ? 'bg-[#121212]' : 'bg-slate-200 border border-slate-300'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
              isTriggered ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </div>
      )

    case 'Toast':
      return isDark ? (
        <div className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-xs shadow-2xl text-neutral-100">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
          <span className="font-semibold text-white">Changes saved successfully</span>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-slate-200 bg-white px-4 py-2.5 text-xs shadow-lg text-slate-900">
          <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
          <span className="font-semibold text-slate-900">Changes saved successfully</span>
        </div>
      )

    case 'Accordion':
      return isDark ? (
        <div className="w-68 rounded-[var(--radius-md)] border border-neutral-700 bg-neutral-900 p-3.5 space-y-2 text-neutral-100 shadow-xl">
          <div className="flex items-center justify-between font-medium text-xs">
            <span className="text-white font-semibold">Accordion Panel</span>
            <span className="text-[10px] text-neutral-400 font-mono">Expand</span>
          </div>
          {isTriggered && (
            <p className="text-[11px] text-neutral-400 pt-2 border-t border-neutral-800 leading-relaxed">
              Expanded disclosure body text animated smoothly.
            </p>
          )}
        </div>
      ) : (
        <div className="w-68 rounded-[var(--radius-md)] border border-slate-200 bg-white p-3.5 space-y-2 text-slate-900 shadow-sm">
          <div className="flex items-center justify-between font-medium text-xs">
            <span className="text-slate-900 font-semibold">Accordion Panel</span>
            <span className="text-[10px] text-slate-500 font-mono">Expand</span>
          </div>
          {isTriggered && (
            <p className="text-[11px] text-slate-600 pt-2 border-t border-slate-100 leading-relaxed">
              Expanded disclosure body text animated smoothly.
            </p>
          )}
        </div>
      )

    default: // Button
      return isDark ? (
        <div className="inline-flex items-center justify-center rounded-[var(--radius-md)] bg-white text-neutral-900 px-5 py-2.5 text-sm font-semibold shadow-lg hover:bg-neutral-100 transition-colors cursor-pointer">
          <span>Interactive Button</span>
        </div>
      ) : (
        <div className="inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[#121212] text-white px-5 py-2.5 text-sm font-semibold shadow-sm hover:bg-[#262626] transition-colors cursor-pointer">
          <span>Interactive Button</span>
        </div>
      )
  }
}

