import { ComponentSpecificationSchema, type ComponentSpecification } from '@ds-os/design-core'

export function buildComponentPrompt(
  componentName: string,
  category: string,
  themeSummary: { primaryAccent: string; neutralBase: string }
) {
  return {
    system: `You are a principal design systems component engineer.
Generate a complete component specification matching ComponentSpecificationSchema.
Include:
- Anatomy (container, label, icon, etc.)
- Variants (e.g. primary, secondary, outline, ghost)
- States (default, hover, focus, active, disabled)
- Token bindings (using semantic paths like color/action/primary, space/3, radius/md)
- Accessibility attributes (ARIA role, keyboard behavior)
Return pure valid JSON matching ComponentSpecificationSchema.`,
    user: `Component Name: ${componentName}
Category: ${category}
System Accents: Primary: ${themeSummary.primaryAccent}, Neutral: ${themeSummary.neutralBase}`,
  }
}
