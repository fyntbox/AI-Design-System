import type { DesignIntent } from './intent-analyzer'
import type { DesignInputManifest } from './input-normalizer'

export type ClarificationDecisionCategory =
  | 'CATEGORY_A_PROCEED'
  | 'CATEGORY_B_ASSUME'
  | 'CATEGORY_C_CLARIFY'

export interface ClarificationAssessment {
  field: string
  importance: number // 0.0 - 1.0
  downstreamImpact: number // 0.0 - 1.0
  confidence: number // 0.0 - 1.0
  contradiction: boolean
  riskScore: number // 0.0 - 1.0
  decisionCategory: ClarificationDecisionCategory
  reason: string
}

export interface ClarificationOption {
  id: string
  label: string
  description: string
  recommended?: boolean
  impactSummary: string
}

export interface ClarificationQuestion {
  id: string
  field: string
  question: string
  context: string
  options: ClarificationOption[]
  defaultOptionId: string
  allowCustomInput: boolean
}

export interface DocumentedAssumption {
  id: string
  field: string
  assumedValue: any
  rationale: string
  riskCategory: 'low' | 'moderate'
  reversibility: 'instant_toggle' | 'token_override'
}

export interface ClarificationEvaluationResult {
  requiresClarification: boolean
  overallRiskScore: number
  decisionCategory: ClarificationDecisionCategory
  questions: ClarificationQuestion[]
  assumptions: DocumentedAssumption[]
  assessments: ClarificationAssessment[]
}

// In-memory memory of answered questions per requestId to prevent loops
const answeredQuestionsStore = new Map<string, Set<string>>()

/**
 * Assesses an intent model and determines if clarification questions must be asked
 * or if generation can safely proceed with documented assumptions.
 */
export function evaluateClarificationNeed(
  intent: DesignIntent,
  manifest?: DesignInputManifest
): ClarificationEvaluationResult {
  const assessments: ClarificationAssessment[] = []
  const questions: ClarificationQuestion[] = []
  const assumptions: DocumentedAssumption[] = []

  // Check 1: Contradictions (e.g. Category D: monochrome vs colored status)
  const contradictions = (intent.conflicts || []).filter((c) =>
    (c.reason && (c.reason.toLowerCase().includes('contradiction') || c.reason.toLowerCase().includes('monochrome'))) ||
    ((c as any).description && ((c as any).description.toLowerCase().includes('contradiction') || (c as any).description.toLowerCase().includes('monochrome')))
  )

  if (contradictions.length > 0) {
    for (const c of contradictions) {
      assessments.push({
        field: c.field,
        importance: 0.95,
        downstreamImpact: 0.95,
        confidence: 0.2,
        contradiction: true,
        riskScore: 0.95,
        decisionCategory: 'CATEGORY_C_CLARIFY',
        reason: c.reason,
      })

      questions.push({
        id: `q-conflict-${c.field.replace(/\./g, '-')}`,
        field: c.field,
        question: 'Resolve conflicting visual instructions:',
        context: c.reason,
        options: [
          {
            id: 'opt-monochrome-with-status',
            label: 'Monochrome Foundations with Muted Status Accents',
            description: 'Surfaces, text, and primary actions are strictly grayscale; status badges & toasts use distinct semantic hues.',
            recommended: true,
            impactSummary: 'Preserves monochrome aesthetic while guaranteeing WCAG safety signals.',
          },
          {
            id: 'opt-pure-monochrome',
            label: 'Pure 100% Monochrome (Icons & Text Only)',
            description: 'Zero colored hues. Success/Error states use high-contrast iconography, borders, and typography badges.',
            impactSummary: 'Strict grayscale, relies on shape and pattern for status distinction.',
          },
        ],
        defaultOptionId: 'opt-monochrome-with-status',
        allowCustomInput: true,
      })
    }
  }

  // Check 2: Missing Domain Context on extremely short ambiguous prompts (Category C benchmark)
  const domainUnknown = intent.unknowns?.find((u) => u.field === 'product.domain' && u.importance === 'high')
  if (domainUnknown) {
    assessments.push({
      field: 'product.domain',
      importance: 0.85,
      downstreamImpact: 0.85,
      confidence: 0.1,
      contradiction: false,
      riskScore: 0.85 * 0.85 * (1 - 0.1), // ~0.65
      decisionCategory: 'CATEGORY_C_CLARIFY',
      reason: domainUnknown.reason,
    })

    questions.push({
      id: 'q-domain-direction',
      field: 'product.category',
      question: 'Which product direction best matches your target application?',
      context: 'You mentioned a modern and premium design system. Clarifying your core use case will tailor the component library.',
      options: [
        {
          id: 'opt-saas-enterprise',
          label: 'Modern B2B SaaS Dashboard',
          description: 'Refined enterprise layouts with stats cards, filterable tables, and high-trust status indicators.',
          recommended: true,
          impactSummary: 'Prioritizes data tables, action toolbars, and modal workflows.',
        },
        {
          id: 'opt-developer-platform',
          label: 'Developer Platform & Cloud Console',
          description: 'Dark-first, high information density, code blocks, monospaced accents, and compact controls.',
          impactSummary: 'Includes code editors, status badges, and terminal surfaces.',
        },
        {
          id: 'opt-creative-editorial',
          label: 'Editorial & Brand Studio',
          description: 'Spacious visual hierarchy, sophisticated serif/sans typography, and warm organic surfaces.',
          impactSummary: 'Focuses on typography cards, hero surfaces, and media presentation.',
        },
      ],
      defaultOptionId: 'opt-saas-enterprise',
      allowCustomInput: true,
    })
  }

  // Check 3: Moderate unknowns -> Document as Category B assumptions
  if (intent.visualDirection?.density?.classification === 'recommended') {
    assumptions.push({
      id: 'asm-density',
      field: 'visualDirection.density',
      assumedValue: intent.visualDirection.density.value,
      rationale: `Selected comfortable density based on ${intent.product?.category?.value || 'standard'} baseline.`,
      riskCategory: 'low',
      reversibility: 'instant_toggle',
    })
  }

  if (intent.visualDirection?.shapeLanguage?.classification === 'inferred') {
    assumptions.push({
      id: 'asm-shape-radius',
      field: 'visualDirection.shapeLanguage',
      assumedValue: intent.visualDirection.shapeLanguage.value,
      rationale: `Applied 6px/8px rounded shape language standard for ${intent.product?.category?.value || 'standard'}.`,
      riskCategory: 'low',
      reversibility: 'token_override',
    })
  }

  if (intent.visualDirection?.primaryColor?.classification === 'unknown') {
    assumptions.push({
      id: 'asm-color-primary',
      field: 'visualDirection.primaryColor',
      assumedValue: 'Harmonic Brand Blue / Indigo (#635BFF)',
      rationale: 'No primary color hex provided. Color Architect will generate an accessible, high-trust 11-step scale.',
      riskCategory: 'low',
      reversibility: 'instant_toggle',
    })
  }

  // Filter out questions already answered in this session
  const answeredSet = answeredQuestionsStore.get(intent.requestId) || new Set<string>()
  const unAnsweredQuestions = questions.filter((q) => !answeredSet.has(q.id))

  const maxRisk = assessments.length > 0 ? Math.max(...assessments.map((a) => a.riskScore)) : 0.1
  const requiresClarification = unAnsweredQuestions.length > 0 && maxRisk >= 0.65

  const decisionCategory: ClarificationDecisionCategory = requiresClarification
    ? 'CATEGORY_C_CLARIFY'
    : assumptions.length > 0
    ? 'CATEGORY_B_ASSUME'
    : 'CATEGORY_A_PROCEED'

  return {
    requiresClarification,
    overallRiskScore: parseFloat(maxRisk.toFixed(2)),
    decisionCategory,
    questions: unAnsweredQuestions,
    assumptions,
    assessments,
  }
}

/**
 * Records user answers to clarification questions and prevents redundant questioning.
 */
export function recordClarificationAnswers(
  requestId: string,
  answers: Record<string, string>,
  intent: DesignIntent
): DesignIntent {
  const answeredSet = answeredQuestionsStore.get(requestId) || new Set<string>()

  for (const [questionId, selectedOptionId] of Object.entries(answers)) {
    answeredSet.add(questionId)

    // Apply answer resolution to intent
    if (questionId.includes('conflict')) {
      if (selectedOptionId === 'opt-monochrome-with-status') {
        intent.constraints.mandatory.push('Monochrome surfaces with distinct WCAG status colors')
        intent.conflicts = intent.conflicts.filter((c) => !c.field.includes('color'))
      } else if (selectedOptionId === 'opt-pure-monochrome') {
        intent.constraints.mandatory.push('Pure 100% monochrome palette (status by icon/text only)')
        intent.conflicts = intent.conflicts.filter((c) => !c.field.includes('color'))
      }
    }

    if (questionId.includes('domain')) {
      if (selectedOptionId === 'opt-saas-enterprise') {
        intent.product.category.value = 'B2B SaaS Dashboard'
        intent.visualDirection.density.value = 'comfortable'
      } else if (selectedOptionId === 'opt-developer-platform') {
        intent.product.category.value = 'Developer Platform'
        intent.visualDirection.density.value = 'compact'
        intent.visualDirection.shapeLanguage.value = 'sharp'
      } else if (selectedOptionId === 'opt-creative-editorial') {
        intent.product.category.value = 'Editorial Studio'
        intent.visualDirection.typographyMood.value = 'editorial-serif'
      }
      intent.unknowns = intent.unknowns.filter((u) => u.field !== 'product.domain')
    }
  }

  answeredQuestionsStore.set(requestId, answeredSet)
  return intent
}

