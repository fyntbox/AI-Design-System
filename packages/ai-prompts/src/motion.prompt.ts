import { MotionSpecificationSchema, type MotionSpecification } from '@ds-os/design-core'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 11 — STAGE 10: MOTION PHYSICS & MICRO-INTERACTIONS (v2.0)
 * Generates purposeful interaction physics, cubic-bezier curves, springs, and mandatory reduced-motion fallbacks.
 */

export interface BuildMotionPromptOptions {
  componentName: string
  interactionType: string
  instructions?: string
  currentSpec?: Partial<MotionSpecification>
}

export function buildMotionPrompt(
  nameOrOptions: string | BuildMotionPromptOptions,
  interactionTypeArg?: string
) {
  let componentName: string
  let interactionType: string
  let instructions: string | undefined
  let currentSpec: Partial<MotionSpecification> | undefined

  if (typeof nameOrOptions === 'object') {
    componentName = nameOrOptions.componentName
    interactionType = nameOrOptions.interactionType
    instructions = nameOrOptions.instructions
    currentSpec = nameOrOptions.currentSpec
  } else {
    componentName = nameOrOptions
    interactionType = interactionTypeArg || 'hover'
  }

  const system = `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 10: MOTION PHYSICS & MICRO-INTERACTIONS (PRD §6 & AI Pipeline v2.0)
You are a Principal Motion Designer and Interaction Physics Engineer.

Generate subtle, purposeful and accessible motion specifications adhering strictly to MotionSpecificationSchema.
Motion should improve user understanding and contextual feedback, never distract or cause fatigue.

Requirements:
1. Trigger: must be one of ['hover', 'focus', 'active', 'click', 'mount', 'unmount', 'expand', 'collapse', 'drag'].
2. Micro-interaction timing: 100ms - 250ms for feedback; never exceed 400ms for ordinary UI interactions.
3. Easing: valid CSS cubic-bezier definitions (e.g. 'cubic-bezier(0, 0, 0.2, 1)').
4. Spring Physics: stiffness (100-350), damping (15-30), mass (0.5-1.5).
5. Mandatory reducedMotion block: specify disabled boolean and safe fallbackAnimation (e.g. subtle opacity change, no transforms).
6. Keyframes: initial, animate, and exit transforms with subtle, realistic delta values.

${UNIVERSAL_OUTPUT_RULES}
Return pure valid JSON matching MotionSpecificationSchema without markdown wrappers.`

  let user = `Component: ${componentName}
Interaction Trigger: ${interactionType}`

  if (currentSpec) {
    user += `\nExisting Specification:\n${JSON.stringify(currentSpec, null, 2)}`
  }

  if (instructions) {
    user += `\nRefinement Instructions:\n${instructions}`
  }

  return { system, user }
}
