import type { DesignToken } from '@ds-os/design-core'

export interface SpacingScale {
  [key: string]: { value: string; px: number; rem: string }
}

/**
 * 4px-base deterministic spacing generator.
 * Per PRD §4.3 & §6.1.
 */
export function generateSpacingScale(): Record<string, DesignToken> {
  const steps = [
    { step: '0', px: 0 },
    { step: '1', px: 4 },
    { step: '2', px: 8 },
    { step: '3', px: 12 },
    { step: '4', px: 16 },
    { step: '5', px: 20 },
    { step: '6', px: 24 },
    { step: '8', px: 32 },
    { step: '10', px: 40 },
    { step: '12', px: 48 },
    { step: '16', px: 64 },
    { step: '20', px: 80 },
    { step: '24', px: 96 },
  ]

  const tokens: Record<string, DesignToken> = {}

  for (const { step, px } of steps) {
    tokens[`space/${step}`] = {
      $type: 'dimension',
      $value: `${px}px`,
      $description: `Spacing step ${step} (${px}px / ${px / 16}rem)`,
    }
  }

  return tokens
}

