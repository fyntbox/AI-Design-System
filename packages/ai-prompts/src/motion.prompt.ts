import { MotionSpecificationSchema, type MotionSpecification } from '@ds-os/design-core'

export function buildMotionPrompt(componentName: string, interactionType: string) {
  return {
    system: `You are a micro-interaction and physics design specialist.
Generate precise spring physics and transition curves for interactive UI components.
Return pure valid JSON matching MotionSpecificationSchema.`,
    user: `Component: ${componentName}
Interaction: ${interactionType}`,
  }
}

