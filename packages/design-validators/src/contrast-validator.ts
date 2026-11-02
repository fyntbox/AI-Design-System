import { checkWcagCompliance, type WcagCompliance } from '@ds-os/design-core'

export interface ContrastCheckItem {
  name: string
  foreground: string
  background: string
  ratio: number
  level: WcagCompliance
  isAccessible: boolean
  isLargeText?: boolean
}

export interface ContrastValidationResult {
  valid: boolean
  totalChecked: number
  passedCount: number
  failedCount: number
  items: ContrastCheckItem[]
}

/**
 * Validates WCAG contrast for pairs of foreground and background colors.
 */
export function validateContrast(
  pairs: Array<{
    name: string
    foreground: string
    background: string
    isLargeText?: boolean
  }>
): ContrastValidationResult {
  const items: ContrastCheckItem[] = pairs.map(({ name, foreground, background, isLargeText }) => {
    try {
      const result = checkWcagCompliance(foreground, background, isLargeText)
      return {
        name,
        foreground,
        background,
        ratio: result.ratio,
        level: result.level,
        isAccessible: result.isAccessible,
        isLargeText,
      }
    } catch {
      return {
        name,
        foreground,
        background,
        ratio: 0,
        level: 'FAIL' as const,
        isAccessible: false,
        isLargeText,
      }
    }
  })

  const failedCount = items.filter((i) => !i.isAccessible).length

  return {
    valid: failedCount === 0,
    totalChecked: items.length,
    passedCount: items.length - failedCount,
    failedCount,
    items,
  }
}

