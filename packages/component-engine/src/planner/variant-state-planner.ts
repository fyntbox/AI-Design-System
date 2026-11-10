import {
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
  type ComponentSpecification,
} from '@dso/design-system-core'
import {
  isMatrixSupported,
  type ComponentShowcase,
  type ShowcaseVariant,
  type ShowcaseState,
} from '@dso/design-system-core'

export const MAX_VARIANTS_PER_COMPONENT = 6
export const MAX_STATES_PER_COMPONENT = 6

/**
 * Structural, passive, or feedback primitives that strictly prohibit artificial
 * interaction states like hover, pressed, or focused.
 */
export const STRUCTURAL_PASSIVE_COMPONENTS = new Set([
  'Separator',
  'Divider',
  'Spinner',
  'Skeleton',
  'AspectRatio',
  'ScrollArea',
  'Progress',
])

export interface ComponentVariantPlan {
  id: string
  label: string
  isDefault: boolean
  description?: string
}

export interface ComponentStatePlan {
  id: string
  label: string
  isDefault: boolean
  description?: string
}

export interface ComponentVariantStatePlan {
  componentId: string
  canonicalName: string
  isStructuralOnly: boolean
  isMatrixSupported: boolean
  variants: ComponentVariantPlan[]
  states: ComponentStatePlan[]
  defaultVariant: string
  defaultState: string
}

export class VariantStatePlannerError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'VariantStatePlannerError'
  }
}

/**
 * Variant & State Planner (Phase 4)
 *
 * Enforces the canonical governance rules:
 * - Ceiling: ≤6 variants and ≤6 states per component.
 * - Structural/passive primitives cannot receive artificial interaction states.
 * - Always includes a valid default variant and default appearance state.
 * - Determines whether an interactive control qualifies for full matrix rendering.
 */
export class VariantStatePlanner {
  /**
   * Plans and validates variant & state configurations for a canonical component.
   */
  public plan(specOrId: ComponentSpecification | string): ComponentVariantStatePlan {
    const spec =
      typeof specOrId === 'string' ? findCanonicalComponent(specOrId) : specOrId

    if (!spec) {
      throw new VariantStatePlannerError(
        `Component "${typeof specOrId === 'string' ? specOrId : 'unknown'}" is not a recognized canonical component.`
      )
    }

    const componentName = spec.name
    const isStructural = STRUCTURAL_PASSIVE_COMPONENTS.has(componentName)

    // 1. Plan variants (Strict limit <= 6)
    const rawVariants = spec.variants && spec.variants.length > 0 ? spec.variants : ['default']
    if (rawVariants.length > MAX_VARIANTS_PER_COMPONENT) {
      console.warn(
        `[VariantStatePlanner] Component "${componentName}" declared ${rawVariants.length} variants; truncating to maximum allowed ${MAX_VARIANTS_PER_COMPONENT}.`
      )
    }
    const boundedVariants = rawVariants.slice(0, MAX_VARIANTS_PER_COMPONENT)
    const variantPlans: ComponentVariantPlan[] = boundedVariants.map((v, i) => ({
      id: v.toLowerCase(),
      label: v.charAt(0).toUpperCase() + v.slice(1),
      isDefault: i === 0,
    }))

    // 2. Plan states (Strict limit <= 6, Structural primitives get default only)
    let boundedStates: string[] = []
    if (isStructural) {
      // Structural primitives MUST NEVER have artificial interaction states
      boundedStates = ['default']
    } else {
      const rawStates = spec.states && spec.states.length > 0 ? spec.states : ['default']
      if (rawStates.length > MAX_STATES_PER_COMPONENT) {
        console.warn(
          `[VariantStatePlanner] Component "${componentName}" declared ${rawStates.length} states; truncating to maximum allowed ${MAX_STATES_PER_COMPONENT}.`
        )
      }
      // Ensure hover, pressed, focused are not present if the component somehow was passive
      boundedStates = rawStates.slice(0, MAX_STATES_PER_COMPONENT)
      if (!boundedStates.includes('default') && !boundedStates.includes('idle')) {
        boundedStates.unshift('default')
        if (boundedStates.length > MAX_STATES_PER_COMPONENT) {
          boundedStates = boundedStates.slice(0, MAX_STATES_PER_COMPONENT)
        }
      }
    }

    const statePlans: ComponentStatePlan[] = boundedStates.map((s, i) => ({
      id: s.toLowerCase(),
      label: s.charAt(0).toUpperCase() + s.slice(1),
      isDefault: s === 'default' || s === 'idle' || i === 0,
    }))

    const matrixAllowed = isStructural ? false : isMatrixSupported(spec.id || componentName.toLowerCase())

    return {
      componentId: spec.id || `component.${componentName.toLowerCase()}`,
      canonicalName: componentName,
      isStructuralOnly: isStructural,
      isMatrixSupported: matrixAllowed,
      variants: variantPlans,
      states: statePlans,
      defaultVariant: variantPlans[0]?.id || 'default',
      defaultState: statePlans.find((s) => s.isDefault)?.id || statePlans[0]?.id || 'default',
    }
  }

  /**
   * Validates that an existing or AI-proposed plan strictly complies with governance rules.
   */
  public validatePlan(plan: ComponentVariantStatePlan): { valid: boolean; violations: string[] } {
    const violations: string[] = []

    if (plan.variants.length > MAX_VARIANTS_PER_COMPONENT) {
      violations.push(
        `Variant count (${plan.variants.length}) exceeds maximum allowable ${MAX_VARIANTS_PER_COMPONENT}`
      )
    }

    if (plan.states.length > MAX_STATES_PER_COMPONENT) {
      violations.push(
        `State count (${plan.states.length}) exceeds maximum allowable ${MAX_STATES_PER_COMPONENT}`
      )
    }

    if (plan.isStructuralOnly) {
      const forbiddenStates = ['hover', 'pressed', 'focused', 'active', 'focus-visible']
      const foundForbidden = plan.states.filter((s) =>
        forbiddenStates.includes(s.id.toLowerCase())
      )
      if (foundForbidden.length > 0) {
        violations.push(
          `Structural component "${plan.canonicalName}" contains prohibited interaction states: ${foundForbidden.map((s) => s.id).join(', ')}`
        )
      }
    }

    if (!plan.variants.some((v) => v.isDefault)) {
      violations.push('No default variant specified in plan')
    }

    if (!plan.states.some((s) => s.isDefault)) {
      violations.push('No default state specified in plan')
    }

    return {
      valid: violations.length === 0,
      violations,
    }
  }
}

export const globalVariantStatePlanner = new VariantStatePlanner()

