'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Compass,
  X,
  Loader2,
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
  AlertBanner,
} from '@ds-os/ui'
import { IntentReviewView } from './intent-preview'
import { ClarificationView } from './clarification-view'
import { StrategyView } from './strategy-view'
import { BlueprintView } from './blueprint-view'
import { GeneratingProgressView } from './generating-view'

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
  {
    id: 'healthcare',
    name: 'Healthcare & Clinical',
    desc: 'Calm medical teal, maximum contrast readability, WCAG AAA compliant.',
    prompt:
      'A healthcare clinician portal with calm medical teal accents, high readability typography, soft borders, and strict WCAG AAA contrast compliance.',
  },
  {
    id: 'ecommerce',
    name: 'Modern E-commerce',
    desc: 'Rich product cards, amber callouts, smooth checkout components.',
    prompt:
      'A premium consumer marketplace with elegant typography, rich product card states, warm amber accents, and polished interactive micro-interactions.',
  },
]

export type CreationStep =
  | 'input'
  | 'intent'
  | 'clarification'
  | 'strategy'
  | 'blueprint'
  | 'generating'

function AnimatedDots() {
  const [dots, setDots] = useState('.')
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '.' : prev + '.'))
    }, 350)
    return () => clearInterval(interval)
  }, [])
  return <span className="inline-block w-4 text-left">{dots}</span>
}

export function NewProjectClient() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedPreset, setSelectedPreset] = useState('')
  const [framework] = useState('react-tailwind')
  const [colorMode, setColorMode] = useState('dual')

  // 3-Stage Orchestration State
  const [currentStep, setCurrentStep] = useState<CreationStep>('input')
  const [isAnalyzingIntent, setIsAnalyzingIntent] = useState(false)
  const [intentData, setIntentData] = useState<any>(null)
  const [userOverrides, setUserOverrides] = useState<any>({})

  // Live generation state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStage, setCurrentStage] = useState('intent_analysis')
  const [progress, setProgress] = useState(0)
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [generatedProjectId, setGeneratedProjectId] = useState<string | null>(null)

  const handlePresetClick = (preset: (typeof PRESETS)[0]) => {
    setSelectedPreset(preset.id)
    setDescription(preset.prompt)
    if (!name) {
      const firstWord = preset.name.split(' ')[0] ?? 'New'
      setName(`${firstWord} Design System`)
    }
  }

  // Polling ref to clean up on unmount or completion
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null)

  const handleClose = useCallback(() => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
    } else {
      router.push('/projects')
    }
  }, [router])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting && !isAnalyzingIntent) {
        handleClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSubmitting, isAnalyzingIntent, handleClose])

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current)
    }
  }, [])

  // Step 1: Submit prompt to Intent Analyzer and advance to Intent view
  const handleAnalyzeIntent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !description) return

    setIsAnalyzingIntent(true)
    setErrorMessage('')

    try {
      const res = await fetch('/api/v1/generations/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: description,
          projectName: name,
          platform: 'web',
          framework,
          styling: 'tailwind-v4',
          themePreference:
            colorMode === 'dark' ? 'dark' : colorMode === 'light' ? 'light' : 'both',
        }),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.error || `Intent analysis failed (${res.status})`)
      }

      const data = await res.json()
      setIntentData(data)
      setCurrentStep('intent')
    } catch (err: any) {
      console.error('Intent analysis failed:', err)
      setErrorMessage(err.message || 'Intent analysis failed. Please try again.')
    } finally {
      setIsAnalyzingIntent(false)
    }
  }

  // Handle answering clarification questions (interim step if ambiguous)
  const handleAnswerClarification = async (answers: Record<string, string>) => {
    try {
      setIsAnalyzingIntent(true)
      const res = await fetch('/api/v1/generations/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: description,
          projectName: name,
          platform: 'web',
          framework,
          styling: 'tailwind-v4',
          themePreference:
            colorMode === 'dark' ? 'dark' : colorMode === 'light' ? 'light' : 'both',
          clarificationAnswers: answers,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setIntentData(data)
        setCurrentStep('strategy')
      } else {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to update blueprint with answers')
      }
    } catch (err: any) {
      console.error('Clarification resolution error:', err)
      setErrorMessage(err.message || 'Failed to record clarification answers.')
    } finally {
      setIsAnalyzingIntent(false)
    }
  }

  // Step 3: Execute generation from Blueprint view
  const handleExecuteGeneration = async () => {
    setCurrentStep('generating')
    setIsSubmitting(true)
    setErrorMessage('')
    setProgress(12)
    setCurrentStage('intent_analysis')
    setStatusMessage('Analyzing product requirements & domain scope...')

    const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    let isFinished = false

    const navigateToProject = (targetId: string) => {
      if (!targetId) return
      try {
        window.location.assign(`/projects/${targetId}`)
      } catch {
        router.push(`/projects/${targetId}` as any)
      }
    }

    // Real-time progress poller connected directly to generation pipeline
    pollTimerRef.current = setInterval(async () => {
      if (isFinished) return
      try {
        const res = await fetch(`/api/v1/generations/${jobId}`)
        if (res.ok) {
          const data = await res.json()
          if (data?.job) {
            const job = data.job
            if (typeof job.progress === 'number' && job.progress > 0) {
              setProgress((prev) => {
                const target = job.progress
                if (target > prev) {
                  return Math.min(
                    target,
                    prev + Math.max(1, Math.round((target - prev) * 0.5))
                  )
                }
                const maxStageCreep = Math.min(98, target + 4)
                if (prev < maxStageCreep) {
                  return Number((prev + 0.3).toFixed(1))
                }
                return prev
              })
            }
            if (job.stage) {
              setCurrentStage(job.stage)
            }
            if (job.message) {
              setStatusMessage(job.message)
            }
            // Proactive completion check from poller
            if (job.status === 'COMPLETED' && job.projectId && !isFinished) {
              isFinished = true
              if (pollTimerRef.current) {
                clearInterval(pollTimerRef.current)
                pollTimerRef.current = null
              }
              setGeneratedProjectId(job.projectId)
              setProgress(100)
              setCurrentStage('canonical_assembly')
              setStatusMessage('Design system assembled & verified! Redirecting to studio...')
              setTimeout(() => {
                navigateToProject(job.projectId)
              }, 400)
            }
          }
        }
      } catch {
        // Polling retry
      }
    }, 400)

    try {
      const response = await fetch('/api/v1/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          projectName: name,
          description,
          framework,
          platform: 'web',
          blueprintId: intentData?.blueprint?.id,
          density: userOverrides?.density,
          shapeLanguage: userOverrides?.shapeLanguage,
        }),
      })

      isFinished = true
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current)
        pollTimerRef.current = null
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Generation failed (${response.status})`)
      }

      const data = await response.json().catch(() => ({}))
      if (!data.projectId) {
        throw new Error('Invalid response received from generation server')
      }

      // Pre-seed local storage with user-provided name so breadcrumbs display it instantly
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem(`ds_name_${data.projectId}`, name)
        }
      } catch { }

      setGeneratedProjectId(data.projectId)
      setProgress(100)
      setCurrentStage('canonical_assembly')
      setStatusMessage('Design system assembled & verified! Redirecting to studio...')

      try {
        router.prefetch(`/projects/${data.projectId}` as any)
      } catch { }

      setTimeout(() => {
        navigateToProject(data.projectId)
      }, 400)
    } catch (err: any) {
      isFinished = true
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current)
        pollTimerRef.current = null
      }
      console.error('Generation submission failed:', err)
      setErrorMessage(err.message || 'Generation failed. Please try again.')
      setIsSubmitting(false)
      setCurrentStep('input')
    }
  }

  const hasClarification =
    intentData?.clarification?.questions?.length > 0 &&
    intentData?.clarification?.requiresClarification

  // 1. GENERATING VIEW (Shows ONLY the generating animation, live typing status, and pipeline steps)
  if (currentStep === 'generating' || isSubmitting) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in-0">
        <div className="relative w-full max-w-2xl my-auto rounded-[var(--radius-lg,12px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-6 sm:p-8 shadow-2xl transition-all">
          <GeneratingProgressView
            projectName={name}
            currentStage={currentStage}
            progress={progress}
            statusMessage={statusMessage}
            projectId={generatedProjectId || undefined}
          />
        </div>
      </div>
    )
  }

  // 2. STEP 1 REVIEW: Intent Understanding & Architecture Review Modal
  if (currentStep === 'intent' && intentData) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in-0"
        onClick={(e) => {
          if (e.target === e.currentTarget && !isSubmitting && !isAnalyzingIntent) handleClose()
        }}
      >
        <div className="relative w-full max-w-5xl my-auto max-h-[92dvh] sm:max-h-[88dvh] flex flex-col rounded-[var(--radius-lg,12px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-2xl overflow-hidden">
          <IntentReviewView
            intentData={intentData}
            onBack={() => setCurrentStep('input')}
            onProceed={(overrides) => {
              setUserOverrides((prev: any) => ({ ...prev, ...overrides }))
              setCurrentStep('strategy')
            }}
            onGoToClarification={() => setCurrentStep('clarification')}
            onClose={handleClose}
            isSubmitting={isAnalyzingIntent}
          />
        </div>
      </div>
    )
  }

  // 3. STEP 1 (SUB-STEP): Clarification Questions Modal
  if (currentStep === 'clarification' && intentData) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in-0"
        onClick={(e) => {
          if (e.target === e.currentTarget && !isSubmitting && !isAnalyzingIntent) handleClose()
        }}
      >
        <div className="relative w-full max-w-5xl my-auto max-h-[92dvh] sm:max-h-[88dvh] flex flex-col rounded-[var(--radius-lg,12px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-2xl overflow-hidden">
          <ClarificationView
            clarification={intentData.clarification}
            onBack={() => setCurrentStep('intent')}
            onConfirm={handleAnswerClarification}
            onClose={handleClose}
            isSubmitting={isAnalyzingIntent}
          />
        </div>
      </div>
    )
  }

  // 4. STEP 2 REVIEW: Design Strategy & Foundation Architecture Modal
  if (currentStep === 'strategy' && intentData) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in-0"
        onClick={(e) => {
          if (e.target === e.currentTarget && !isSubmitting && !isAnalyzingIntent) handleClose()
        }}
      >
        <div className="relative w-full max-w-5xl my-auto max-h-[92dvh] sm:max-h-[88dvh] flex flex-col rounded-[var(--radius-lg,12px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-2xl overflow-hidden">
          <StrategyView
            strategy={intentData.strategy}
            intent={intentData.intent}
            onBack={() => {
              if (hasClarification) {
                setCurrentStep('clarification')
              } else {
                setCurrentStep('intent')
              }
            }}
            onApprove={() => setCurrentStep('blueprint')}
            onClose={handleClose}
            isSubmitting={isAnalyzingIntent}
          />
        </div>
      </div>
    )
  }

  // 5. STEP 3 REVIEW: Design System Blueprint Contract Modal
  if (currentStep === 'blueprint' && intentData) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in-0"
        onClick={(e) => {
          if (e.target === e.currentTarget && !isSubmitting && !isAnalyzingIntent) handleClose()
        }}
      >
        <div className="relative w-full max-w-5xl my-auto max-h-[92dvh] sm:max-h-[88dvh] flex flex-col rounded-[var(--radius-lg,12px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-2xl overflow-hidden">
          <BlueprintView
            blueprint={intentData.blueprint}
            validation={intentData.validation}
            strategy={intentData.strategy}
            intent={intentData.intent}
            onBack={() => setCurrentStep('strategy')}
            onStartGeneration={handleExecuteGeneration}
            onClose={handleClose}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    )
  }

  // 6. INITIAL STEP: Create Design System Input Modal
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in-0"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting && !isAnalyzingIntent) handleClose()
      }}
    >
      <div className="relative w-full max-w-3xl my-auto max-h-[92dvh] sm:max-h-[88dvh] flex flex-col rounded-[var(--radius-lg,12px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4  bg-[var(--surface-primary)]">
          <div className="pr-4">
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Create design system
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Describe your product vision. AI analyzes intent, builds an immutable blueprint contract, and coordinates specialized agents.
            </p>
          </div>

          {/* High-visibility Close Button */}
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--surface-secondary)] hover:bg-[var(--surface-tertiary)] border border-[var(--border-default)] transition-colors cursor-pointer shrink-0 shadow-2xs"
            aria-label="Close modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <form onSubmit={handleAnalyzeIntent} className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5">
          {errorMessage && (
            <AlertBanner
              variant="error"
              title="Error occurred"
              onClose={() => setErrorMessage('')}
            >
              {errorMessage}
            </AlertBanner>
          )}

          {/* System Info Card */}
          <Card className="rounded-[var(--radius-md,8px)] bg-[var(--surface-secondary)] dark:bg-[var(--bg-tertiary)]/70 border border-[var(--border-default)] shadow-2xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-[var(--text-primary)]">System information</CardTitle>
              <CardDescription className="text-xs text-[var(--text-muted)]">
                Give your design system a recognizable title and theme architecture.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Parallel Input Fields: Design system name and Theme architecture */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="project-name" className="text-xs font-semibold text-[var(--text-primary)]">
                    Design system name
                  </Label>
                  <Input
                    id="project-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Apex Design System"
                    required
                    disabled={isSubmitting || isAnalyzingIntent}
                    className="bg-[var(--surface-primary)] border-[var(--border-strong)] placeholder:text-[var(--text-placeholder)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="color-mode" className="text-xs font-semibold text-[var(--text-primary)]">Theme architecture</Label>
                  <Select
                    id="color-mode"
                    value={colorMode}
                    onChange={(e) => setColorMode(e.target.value)}
                    disabled={isSubmitting || isAnalyzingIntent}
                  >
                    <option value="dual">Dual light & dark (auto-paired)</option>
                    <option value="light">Light theme only</option>
                    <option value="dark">Dark theme only</option>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Visual Direction Card */}
          <Card className="rounded-[var(--radius-md,8px)] bg-[var(--surface-secondary)] dark:bg-[var(--bg-tertiary)]/70 border border-[var(--border-default)] shadow-2xs">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-[var(--text-primary)]">
                  Product vision & visual prompt
                </CardTitle>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {description.length} characters
                </span>
              </div>
              <CardDescription className="text-xs text-[var(--text-muted)]">
                Describe your product vibe, target user, primary brand colors, typography mood, and component needs.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Natural Language Prompt Area */}
              <div className="space-y-1.5">
                <Textarea
                  id="product-description"
                  rows={4}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value)
                    setSelectedPreset('')
                  }}
                  placeholder="e.g. A modern fintech analytics app for young investors. Clean, trustworthy, minimal and modern with crisp emerald primary, dark/light themes, and WCAG AA contrast..."
                  required
                  disabled={isSubmitting || isAnalyzingIntent}
                  className="bg-[var(--surface-primary)] border-[var(--border-strong)] placeholder:text-[var(--text-placeholder)]"
                />
              </div>

              {/* Domain Preset Pills */}
              <div className="space-y-2 pt-1">
                <span className="text-xs font-semibold text-[var(--text-secondary)] block">
                  Or start with a domain preset:
                </span>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((preset) => {
                    const isSelected = selectedPreset === preset.id
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePresetClick(preset)}
                        disabled={isSubmitting || isAnalyzingIntent}
                        className={`px-3 py-1.5 rounded-[var(--radius-sm,6px)] text-xs font-medium border transition-all cursor-pointer ${isSelected
                          ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs'
                          : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                          }`}
                      >
                        {preset.name}
                      </button>
                    )
                  })}
                </div>
              </div>

            </CardContent>
          </Card>

          {/* Hidden submit trigger button */}
          <button type="submit" id="submit-hidden-btn" className="hidden" />
        </form>

        {/* Modal Fixed Footer Actions */}
        <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-4  bg-[var(--surface-primary)]">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
            <span>Deterministic intent extraction & blueprint validation</span>
          </div>
          <div className="flex items-center">
            <Button
              type="button"
              size="md"
              onClick={() => {
                if (isAnalyzingIntent || isSubmitting) return
                const btn = document.getElementById('submit-hidden-btn') as HTMLButtonElement
                if (btn) btn.click()
              }}
              disabled={isSubmitting || (!isAnalyzingIntent && (!name || !description))}
              className={`gap-2 min-w-[280px] sm:min-w-[320px] justify-center transition-all ${isAnalyzingIntent
                ? 'bg-[var(--button-primary-bg)] text-[var(--button-primary-text)] opacity-100 cursor-wait shadow-md'
                : ''
                }`}
            >
              {isAnalyzingIntent ? (
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--button-primary-text)]">
                  <Loader2 size={14} className="animate-spin text-[var(--button-primary-text)] shrink-0" />
                  <span>Analyzing the intent</span>
                  <AnimatedDots />
                </span>
              ) : (
                <>
                  <Compass size={16} />
                  <span>Analyze intent & architect</span>
                  <ArrowRight size={16} />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
