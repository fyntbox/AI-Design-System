import type { DesignToken } from '@ds-os/design-core'

export interface GridBreakpoint {
  name: string
  minWidth: string
  columns: number
  gutter: string
  margin: string
}

export const DEFAULT_BREAKPOINTS: GridBreakpoint[] = [
  { name: 'sm', minWidth: '640px', columns: 4, gutter: '16px', margin: '16px' },
  { name: 'md', minWidth: '768px', columns: 8, gutter: '20px', margin: '24px' },
  { name: 'lg', minWidth: '1024px', columns: 12, gutter: '24px', margin: '32px' },
  { name: 'xl', minWidth: '1280px', columns: 12, gutter: '24px', margin: '40px' },
  { name: '2xl', minWidth: '1536px', columns: 12, gutter: '32px', margin: '48px' },
]

/**
 * Deterministic responsive grid generator.
 * Per PRD §4.5.
 */
export function generateGridTokens(): Record<string, DesignToken> {
  const tokens: Record<string, DesignToken> = {}

  for (const bp of DEFAULT_BREAKPOINTS) {
    tokens[`breakpoint/${bp.name}`] = {
      $type: 'dimension',
      $value: bp.minWidth,
      $description: `Responsive breakpoint min-width for ${bp.name}`,
    }
    tokens[`grid/${bp.name}/columns`] = {
      $type: 'number',
      $value: bp.columns,
      $description: `Grid column count for ${bp.name}`,
    }
    tokens[`grid/${bp.name}/gutter`] = {
      $type: 'dimension',
      $value: bp.gutter,
      $description: `Grid gutter width for ${bp.name}`,
    }
  }

  return tokens
}

