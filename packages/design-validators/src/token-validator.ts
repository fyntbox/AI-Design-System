import {
  DesignSystemSpecificationSchema,
  type DesignSystemSpecification,
} from '@ds-os/design-core'
import { validateNaming } from './naming-validator'
import { validateReferences } from './reference-validator'

export interface DesignSystemValidationResult {
  valid: boolean
  schemaErrors: string[]
  namingErrors: string[]
  referenceErrors: string[]
}

/**
 * Validates a complete DesignSystemSpecification against:
 * 1. Zod schema
 * 2. Predictable naming rules
 * 3. Acyclic and complete alias references
 */
export function validateDesignSystem(data: unknown): DesignSystemValidationResult {
  const parseResult = DesignSystemSpecificationSchema.safeParse(data)
  const schemaErrors: string[] = []

  if (!parseResult.success) {
    for (const issue of parseResult.error.issues) {
      schemaErrors.push(`${issue.path.join('.')}: ${issue.message}`)
    }
  }

  const namingErrors: string[] = []
  const referenceErrors: string[] = []

  if (parseResult.success) {
    const spec = parseResult.data

    // Extract all token paths for naming validation
    const tokenPaths: string[] = []
    const tokenMap: Record<string, unknown> = {}

    // Collect color neutrals & statuses
    if (spec.foundations?.colors?.neutral) {
      for (const [step, val] of Object.entries(spec.foundations.colors.neutral)) {
        const p = `color/neutral/${step}`
        tokenPaths.push(p)
        tokenMap[p] = val
      }
    }

    // Collect spacing scale
    if (spec.foundations?.spacing?.scale) {
      for (const [step, val] of Object.entries(spec.foundations.spacing.scale)) {
        const p = `spacing/${step}`
        tokenPaths.push(p)
        tokenMap[p] = val
      }
    }

    const namingResult = validateNaming(tokenPaths)
    namingErrors.push(...namingResult.errors)

    const refResult = validateReferences(tokenMap)
    referenceErrors.push(...refResult.errors)
  }

  const valid =
    schemaErrors.length === 0 && namingErrors.length === 0 && referenceErrors.length === 0

  return {
    valid,
    schemaErrors,
    namingErrors,
    referenceErrors,
  }
}

