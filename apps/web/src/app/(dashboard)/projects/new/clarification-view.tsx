'use client'

import React, { useState } from 'react'
import {
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
} from 'lucide-react'
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Input,
} from '@ds-os/ui'

export interface ClarificationViewProps {
  clarification: any
  onBack: () => void
  onConfirm: (answers: Record<string, string>) => void
  onClose?: () => void
  isSubmitting?: boolean
}

export function ClarificationView({
  clarification,
  onBack,
  onConfirm,
  onClose,
  isSubmitting = false,
}: ClarificationViewProps) {
  const questions = clarification?.questions || []

  // Pre-seed answers with defaultOptionId or recommended option
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const q of questions) {
      if (q.defaultOptionId) {
        initial[q.id] = q.defaultOptionId
      } else {
        const rec = q.options?.find((o: any) => o.recommended)
        if (rec) initial[q.id] = rec.id
        else if (q.options?.[0]) initial[q.id] = q.options[0].id
      }
    }
    return initial
  })

  // State for custom answers
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({})
  const [showCustomInput, setShowCustomInput] = useState<Record<string, boolean>>({})

  const handleSelectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
    setShowCustomInput((prev) => ({ ...prev, [questionId]: false }))
  }

  const handleCustomChange = (questionId: string, value: string) => {
    setCustomAnswers((prev) => ({ ...prev, [questionId]: value }))
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
  }

  const toggleCustom = (questionId: string) => {
    const isShowing = !showCustomInput[questionId]
    setShowCustomInput((prev) => ({ ...prev, [questionId]: isShowing }))
    const existingCustom = customAnswers[questionId]
    if (isShowing && existingCustom) {
      setAnswers((prev) => ({ ...prev, [questionId]: existingCustom }))
    }
  }

  const handleConfirmAnswers = () => {
    onConfirm(answers)
  }

  const riskPercent = Math.round((clarification?.riskScore || 0.65) * 100)

  return (
    <div className="flex flex-col w-full max-h-[92dvh] sm:max-h-[88dvh] overflow-hidden bg-[var(--surface-primary)]">
      {/* 1. FIXED MODAL HEADER */}
      <div className="shrink-0 flex items-center justify-between px-6 py-4  bg-[var(--surface-primary)] z-10">
        <div className="flex items-center gap-3 pr-4">
          <div className="w-10 h-10 rounded-[var(--radius-md,8px)] bg-amber-600 text-white flex items-center justify-center font-semibold text-lg shadow-xs shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Clarification Questions ({questions.length})
              </h2>
              <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5">
                Stage 1 of 3 · Clarification
              </Badge>
              <Badge variant="warning" className="text-xs px-2 py-0.5">
                Ambiguity risk: {riskPercent}%
              </Badge>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              The AI detected ambiguous instructions that affect token generation. Confirming choices prevents downstream rework.
            </p>
          </div>
        </div>

        {/* Visible, styled close button in the header */}
        <button
          type="button"
          onClick={onClose || onBack}
          className="rounded-lg p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--surface-secondary)] hover:bg-[var(--surface-tertiary)] border border-[var(--border-default)] transition-colors cursor-pointer shrink-0 shadow-2xs"
          aria-label="Close dialog"
        >
          <X size={18} strokeWidth={2.5} />
        </button>
      </div>

      {/* 2. SCROLLABLE CENTER CONTENT */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5">
        {questions.map((q: any, idx: number) => {
          const selectedOptionId = answers[q.id]
          const isCustomActive = showCustomInput[q.id]

          return (
            <Card key={q.id} className="rounded-[var(--radius-md,8px)] border-[var(--border-default)]">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[var(--surface-secondary)] text-[var(--text-secondary)] font-mono text-xs font-semibold">
                      {idx + 1}
                    </span>
                    <CardTitle className="text-sm font-semibold">{q.question}</CardTitle>
                  </div>
                  <Badge variant="outline" className="text-[10px] capitalize">
                    {q.category}
                  </Badge>
                </div>
                {q.context && (
                  <CardDescription className="text-xs pt-1 pl-7">
                    {q.context}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-3 pl-7">
                {/* Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(q.options || []).map((opt: any) => {
                    const isSelected = selectedOptionId === opt.id && !isCustomActive

                    return (
                      <div
                        key={opt.id}
                        onClick={() => handleSelectOption(q.id, opt.id)}
                        className={`p-3 rounded-[var(--radius-sm,6px)] border cursor-pointer transition-all ${isSelected
                          ? 'border-[var(--action-primary)] bg-[var(--action-primary)]/5 dark:bg-[var(--action-primary)]/10 ring-1 ring-[var(--action-primary)] shadow-2xs'
                          : 'border-[var(--border-default)] bg-[var(--surface-primary)] hover:border-[var(--border-strong)]'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected
                                ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
                                : 'border-[var(--border-default)] bg-transparent'
                                }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </div>
                            <span
                              className={`text-xs font-medium ${isSelected
                                ? 'text-[var(--action-primary)] font-semibold'
                                : 'text-[var(--text-primary)]'
                                }`}
                            >
                              {opt.label}
                            </span>
                          </div>

                          {opt.recommended && (
                            <Badge variant="success" className="text-[10px] px-1.5 py-0">
                              Recommended
                            </Badge>
                          )}
                        </div>
                        {opt.description && (
                          <p className="text-[11px] text-[var(--text-secondary)] mt-1.5 pl-6 leading-relaxed">
                            {opt.description}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Custom Option Toggle */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => toggleCustom(q.id)}
                    className="text-xs text-[var(--action-primary)] hover:underline font-medium cursor-pointer"
                  >
                    {isCustomActive ? 'Cancel custom specification' : '+ Provide custom specification'}
                  </button>

                  {isCustomActive && (
                    <div className="mt-2 animate-in fade-in-50">
                      <Input
                        placeholder="Type custom instructions for this parameter..."
                        value={customAnswers[q.id] || ''}
                        onChange={(e) => handleCustomChange(q.id, e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* 3. FIXED MODAL FOOTER */}
      <div className="shrink-0 flex items-center justify-between px-6 py-4  bg-[var(--surface-primary)] z-10">
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <HelpCircle size={14} className="text-amber-500 shrink-0" />
          <span>Clarification helps specialized agents synthesize exact token boundaries.</span>
        </div>

        {/* Action buttons at bottom right corner */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={onBack}
            disabled={isSubmitting}
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to intent
          </Button>

          <Button
            variant="default"
            size="md"
            onClick={handleConfirmAnswers}
            loading={isSubmitting}
          >
            <span>Confirm answers & view strategy</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
