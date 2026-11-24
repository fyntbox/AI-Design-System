/**
 * Authoritative AST Compliance Auditor for Antigravity Design System (ADS)
 * Strictly audits React TSX code against AGENTS.md prime directives:
 * 1. Zero Raw Hex Colors (Semantic Tokens only)
 * 2. Strict 4px Spatial Baseline
 * 3. Focus Indicator Integrity
 * 4. WCAG 2.5.5 Touch Target Envelopes (min 44x44px)
 */

export interface ComplianceViolation {
  rule: 'ZERO_RAW_HEX' | 'GRID_4PX_SPACING' | 'FOCUS_INDICATOR' | 'TOUCH_TARGET_ENVELOPE' | 'ACCESSIBILITY_NAME'
  severity: 'ERROR' | 'WARNING'
  message: string
  line?: number
  match?: string
}

export interface ComplianceAuditReport {
  isValid: boolean
  violations: ComplianceViolation[]
  score: number // 0-100
  summary: string
}

/**
 * Strips comments from TSX code before auditing to avoid false positives in docstrings
 */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*/g, '')
}

/**
 * Audits a TSX source string for strict design system compliance
 */
export function auditTsxCompliance(sourceCode: string): ComplianceAuditReport {
  const violations: ComplianceViolation[] = []
  const cleanCode = stripComments(sourceCode)
  const lines = sourceCode.split('\n')

  // 1. Audit: Zero Raw Hex Colors
  const hexRegex = /(#[0-9a-fA-F]{3,8})\b/g
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line) continue
    const trimmed = line.trim()
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) continue

    let match: RegExpExecArray | null
    while ((match = hexRegex.exec(line)) !== null) {
      const hexVal = match[1] ?? ''
      violations.push({
        rule: 'ZERO_RAW_HEX',
        severity: 'ERROR',
        message: `Raw hex color "${hexVal}" found on line ${i + 1}. Strictly use semantic tokens (e.g. var(--action-primary) or bg-[var(--action-primary)]).`,
        line: i + 1,
        match: hexVal,
      })
    }
  }

  // 2. Audit: 4px Spatial Grid
  // Detects arbitrary non-4px pixel values in Tailwind brackets or styles: p-[13px], gap-[7px], etc.
  const arbitraryPixelRegex = /(?:p|m|gap|top|right|bottom|left|w|h|min-w|min-h|max-w|max-h)(?:[trblxy])?-\[(\d+)px\]/g
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line) continue
    let match: RegExpExecArray | null
    while ((match = arbitraryPixelRegex.exec(line)) !== null) {
      const matchText = match[0] ?? ''
      const pxStr = match[1] ?? '0'
      const pxValue = parseInt(pxStr, 10)
      if (pxValue % 4 !== 0) {
        violations.push({
          rule: 'GRID_4PX_SPACING',
          severity: 'ERROR',
          message: `Spacing value "${matchText}" (${pxValue}px) on line ${i + 1} violates the 4px baseline scale. Value must be divisible by 4.`,
          line: i + 1,
          match: matchText,
        })
      }
    }
  }

  // 3. Audit: Focus Indicators
  // If outline: none or outline-none is used, must have focus-visible or ring
  if (
    cleanCode.includes('outline-none') ||
    cleanCode.includes('outline: none') ||
    cleanCode.includes('outline:none')
  ) {
    const hasFocusRing =
      cleanCode.includes('focus-visible') ||
      cleanCode.includes('ring-') ||
      cleanCode.includes('focus:border') ||
      cleanCode.includes('focus:ring')

    if (!hasFocusRing) {
      violations.push({
        rule: 'FOCUS_INDICATOR',
        severity: 'ERROR',
        message: 'Component strips focus indicators (outline: none / outline-none) without supplying a visible focus ring or focus-visible state.',
      })
    }
  }

  // 4. Audit: Interactive Touch Hit Target Envelope (WCAG 2.5.5)
  const isInteractiveControl =
    cleanCode.includes('<button') ||
    cleanCode.includes('HTMLButtonElement') ||
    cleanCode.includes('<input') ||
    cleanCode.includes('role="button"')

  if (isInteractiveControl) {
    const hasTouchEnvelope =
      cleanCode.includes('44px') ||
      cleanCode.includes('h-11') ||
      cleanCode.includes('min-h-[44px]') ||
      cleanCode.includes('min-h-[48px]') ||
      cleanCode.includes('min-w-[44px]') ||
      cleanCode.includes('hitTarget')

    if (!hasTouchEnvelope) {
      violations.push({
        rule: 'TOUCH_TARGET_ENVELOPE',
        severity: 'WARNING',
        message: 'Interactive control does not declare an explicit minimum 44px hit target envelope (WCAG 2.5.5).',
      })
    }
  }

  const errorCount = violations.filter((v) => v.severity === 'ERROR').length
  const warningCount = violations.filter((v) => v.severity === 'WARNING').length
  const score = Math.max(0, 100 - errorCount * 25 - warningCount * 10)

  return {
    isValid: errorCount === 0,
    violations,
    score,
    summary:
      errorCount === 0
        ? `Compliant (${score}/100) — Passed all design system rules.`
        : `Non-Compliant (${score}/100) — Found ${errorCount} error(s) and ${warningCount} warning(s).`,
  }
}
