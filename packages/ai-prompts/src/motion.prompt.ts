import { MotionSpecificationSchema, type MotionSpecification } from '@ds-os/design-core'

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

  const system = `You are a micro-interaction and physics design specialist for production design systems.
Generate precise, responsive spring physics and transition curves adhering to MotionSpecificationSchema.
Requirements:
1. Trigger: must be one of 'hover', 'focus', 'active', 'click', 'mount', 'unmount', 'expand', 'collapse', 'drag'.
2. Initial, Animate, and Exit keyframes with subtle, realistic transformations (scale, opacity, y, x).
3. Duration: between '100ms' and '400ms' for micro-interactions; never sluggish.
4. Easing: standard cubic-bezier curve (e.g. cubic-bezier(0, 0, 0.2, 1)).
5. Spring: stiffness (100-350), damping (15-30), mass (0.5-1.5).
6. Mandatory reducedMotion block: specify disabled boolean and safe fallbackAnimation (e.g. subtle opacity only, no transforms).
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
