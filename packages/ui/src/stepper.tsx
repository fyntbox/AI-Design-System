'use client'

import * as React from 'react'
import { Check } from 'lucide-react'
import { cn } from './utils'

export interface StepItem {
  id: string | number
  title: string
  description?: string
}

export interface StepperProps {
  steps: StepItem[]
  currentStep: number // 0-indexed
  onStepClick?: (stepIndex: number) => void
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

export function Stepper({
  steps,
  currentStep,
  onStepClick,
  orientation = 'horizontal',
  className,
}: StepperProps) {
  return (
    <nav
      aria-label="Progress"
      className={cn(
        'w-full',
        orientation === 'horizontal'
          ? 'flex items-center justify-between'
          : 'flex flex-col space-y-4',
        className
      )}
    >
      {steps.map((step, idx) => {
        const isCompleted = idx < currentStep
        const isCurrent = idx === currentStep
        const isPending = idx > currentStep

        return (
          <div
            key={step.id}
            className={cn(
              'flex items-center',
              orientation === 'horizontal' && 'flex-1 last:flex-none'
            )}
          >
            <div
              onClick={() => onStepClick?.(idx)}
              className={cn(
                'group flex items-center gap-3 cursor-pointer select-none',
                !onStepClick && 'cursor-default'
              )}
            >
              {/* Step Circle */}
              <div
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors',
                  isCompleted &&
                    'bg-[var(--action-primary)] text-[var(--action-primary-foreground)]',
                  isCurrent &&
                    'border-2 border-[var(--action-primary)] text-[var(--action-primary)] bg-[var(--surface-primary)]',
                  isPending &&
                    'border border-[var(--border-default)] text-[var(--text-tertiary)] bg-[var(--surface-secondary)]'
                )}
              >
                {isCompleted ? <Check className="h-4 w-4 stroke-[2.5]" /> : idx + 1}
              </div>

              {/* Step Text */}
              <div className="text-left">
                <p
                  className={cn(
                    'text-xs font-semibold leading-tight',
                    isCurrent
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)]'
                  )}
                >
                  {step.title}
                </p>
                {step.description && (
                  <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                    {step.description}
                  </p>
                )}
              </div>
            </div>

            {/* Connecting Line */}
            {orientation === 'horizontal' && idx < steps.length - 1 && (
              <div
                className={cn(
                  'h-0.5 flex-1 mx-4 transition-colors',
                  idx < currentStep ? 'bg-[var(--action-primary)]' : 'bg-[var(--border-default)]'
                )}
              />
            )}
          </div>
        )
      })}
    </nav>
  )
}

