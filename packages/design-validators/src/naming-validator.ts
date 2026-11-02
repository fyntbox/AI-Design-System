import { isValidTokenPath } from '@ds-os/design-core'

export interface NamingValidationResult {
  valid: boolean
  errors: string[]
}

/**
 * Validates that token paths adhere to the canonical slash-separated convention.
 * e.g. "color/text/primary"
 */
export function validateNaming(paths: string[]): NamingValidationResult {
  const errors: string[] = []
  const seen = new Set<string>()

  for (const path of paths) {
    if (!path || path.trim() === '') {
      errors.push('Empty token path is not allowed')
      continue
    }

    if (!isValidTokenPath(path)) {
      errors.push(
        `Token path "${path}" is invalid. Expected slash-separated lowercase format e.g. "color/text/primary"`
      )
    }

    const lower = path.toLowerCase()
    if (seen.has(lower)) {
      errors.push(`Duplicate token path detected: "${path}"`)
    }
    seen.add(lower)
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

