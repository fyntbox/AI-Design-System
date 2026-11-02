import {
  isTokenAlias,
  normalizeReferencePath,
  resolveTokenValue,
  CircularReferenceError,
  UnresolvedTokenReferenceError,
} from '@ds-os/design-core'

export interface ReferenceValidationResult {
  valid: boolean
  errors: string[]
  unresolvedReferences: string[]
  circularReferences: string[]
}

/**
 * Validates that all alias references in a token map are resolvable and acyclic.
 */
export function validateReferences(
  tokensMap: Map<string, unknown> | Record<string, unknown>
): ReferenceValidationResult {
  const errors: string[] = []
  const unresolvedReferences: string[] = []
  const circularReferences: string[] = []

  const entries =
    tokensMap instanceof Map ? Array.from(tokensMap.entries()) : Object.entries(tokensMap)

  for (const [path, value] of entries) {
    if (isTokenAlias(value)) {
      try {
        resolveTokenValue(value, tokensMap)
      } catch (err) {
        if (err instanceof CircularReferenceError) {
          circularReferences.push(err.message)
          errors.push(err.message)
        } else if (err instanceof UnresolvedTokenReferenceError) {
          const norm = normalizeReferencePath(value)
          unresolvedReferences.push(norm)
          errors.push(`Token "${path}" references non-existent token: "${value}"`)
        } else if (err instanceof Error) {
          errors.push(`Token "${path}": ${err.message}`)
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    unresolvedReferences,
    circularReferences,
  }
}

