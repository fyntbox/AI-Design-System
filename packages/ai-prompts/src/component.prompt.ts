import { ComponentSpecificationSchema, type ComponentSpecification } from '@ds-os/design-core'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 9 — STAGE 8: COMPONENT ARCHITECTURE & SPECIFICATION (v2.0)
 * Generates full component anatomy, variants, sizes, interaction states, accessibility, and token bindings.
 */

export interface BuildComponentPromptOptions {
  componentName: string
  category: string
  themeSummary?: { primaryAccent: string; neutralBase: string }
  instructions?: string
  currentSpec?: Partial<ComponentSpecification>
}

export function buildComponentPrompt(
  nameOrOptions: string | BuildComponentPromptOptions,
  categoryArg?: string,
  themeSummaryArg?: { primaryAccent: string; neutralBase: string }
) {
  let componentName: string
  let category: string
  let themeSummary = { primaryAccent: '#4f46e5', neutralBase: '#18181b' }
  let instructions: string | undefined
  let currentSpec: Partial<ComponentSpecification> | undefined

  if (typeof nameOrOptions === 'object') {
    componentName = nameOrOptions.componentName
    category = nameOrOptions.category
    if (nameOrOptions.themeSummary) themeSummary = nameOrOptions.themeSummary
    instructions = nameOrOptions.instructions
    currentSpec = nameOrOptions.currentSpec
  } else {
    componentName = nameOrOptions
    category = categoryArg || 'actions'
    if (themeSummaryArg) themeSummary = themeSummaryArg
  }

  const system = `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 8: COMPONENT ARCHITECTURE & SPECIFICATION (PRD §5 & AI Pipeline v2.0)
You are a Principal Design Systems Engineer and Senior Frontend Component Architect.

Generate reusable, accessible and production-ready component specifications adhering strictly to ComponentSpecificationSchema.
Think about each component as an enterprise reusable product asset working across multiple screens, themes, and interaction states.

Requirements:
1. Component Anatomy: root, container, content, label, icon, leadingElement, trailingElement where applicable.
2. Variants: standard design system variants (e.g. primary, secondary, outline, ghost, danger).
3. Sizes: sm, md, lg with explicit dimensions (height, paddingX, paddingY, iconGap, fontSize, borderRadius).
4. States: default, hover, focus, active, disabled, loading where appropriate.
5. Token Bindings: semantic token paths only (e.g. color/action/primary, space/3, radius/md, color/text/primary).
6. Accessibility: semanticElement, ARIA role, keyboardInteractions array, ariaAttributes map, focusGuidance, screenReaderGuidance.
7. Motion: duration (e.g. '150ms'), easing (e.g. 'cubic-bezier(0, 0, 0.2, 1)').
8. Dependencies: identify subcomponents and primitives reused.

${UNIVERSAL_OUTPUT_RULES}
Return pure valid JSON matching ComponentSpecificationSchema without markdown fences or extraneous text.`

  let user = `Component: ${componentName}
Category: ${category}
Design System Theme: Primary Accent: ${themeSummary.primaryAccent}, Neutral Base: ${themeSummary.neutralBase}`

  if (currentSpec) {
    user += `\nExisting Specification to Refine:\n${JSON.stringify(currentSpec, null, 2)}`
  }

  if (instructions) {
    user += `\nSpecific User Refinement Instructions:\n${instructions}`
  }

  return { system, user }
}
