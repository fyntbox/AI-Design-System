import { ComponentSpecificationSchema, type ComponentSpecification } from '@ds-os/design-core'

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
  let themeSummary = { primaryAccent: '#121212', neutralBase: '#64748b' }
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

  const system = `You are a principal design systems component engineer.
Generate a complete, production-ready component specification adhering strictly to ComponentSpecificationSchema.
Requirements:
1. Complete Anatomy: container, content, label, icon, leadingElement, trailingElement where applicable.
2. Variants: standard design system variants (e.g. primary, secondary, outline, ghost, danger).
3. Sizes: sm, md, lg with explicit dimensions (height, paddingX, paddingY, iconGap, fontSize, borderRadius).
4. States: default, hover, focus, active, disabled, loading where appropriate.
5. Token Bindings: semantic token paths only (e.g. color/action/primary, space/3, radius/md, color/text/primary).
6. Accessibility: ARIA role, keyboardInteractions array, ariaAttributes map, focusGuidance.
7. Motion: duration (e.g. '150ms'), easing (e.g. 'ease-out').
8. Code Output: Clean, accessible React + TypeScript snippet using Tailwind CSS classes.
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
