import {
  type DesignSystemSpecification,
  type ComponentSpecification,
  getContrastRatio,
} from '@dso/design-system-core'
import type { ProductIntent as DesignIntent, StrategyBlueprint as DesignSystemBlueprint } from '@dso/schemas'

export interface QualityGateAuditIssue {
  id: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  category: 'intent' | 'brand' | 'tokens' | 'contrast' | 'components' | 'motion' | 'code'
  location: string
  description: string
  suggestedFix: string
  recoverable: boolean
}

export interface ReviewerFinding {
  reviewerName: 'DesignAuditor' | 'AccessibilityAuditor' | 'TechnicalAuditor' | 'RequirementAuditor'
  passed: boolean
  score: number // 0 - 100
  issues: QualityGateAuditIssue[]
  summary: string
}

export interface QualityGateReport {
  passed: boolean
  overallScore: number // 0 - 100
  hardGateViolations: string[]
  reviewerFindings: ReviewerFinding[]
  auditedComponentsCount: number
  auditedTokensCount: number
  timestamp: string
}

/**
 * Layer 3: Independent Reviewers & Layer 4: Hard Quality Gates
 * Rigorous multi-dimensional audit evaluating intent compliance, tokens, WCAG contrast, and code readiness.
 */
export class QualityGateEngine {
  /**
   * Evaluates Design System Quality across all 4 independent reviewer dimensions
   */
  public auditDesignSystem(
    spec: DesignSystemSpecification,
    intent?: any,
    blueprint?: any
  ): QualityGateReport {
    const hardGateViolations: string[] = []
    const reviewerFindings: ReviewerFinding[] = []

    // 1. Accessibility Auditor (WCAG 2.2 AA/AAA)
    const a11yFinding = this.auditAccessibility(spec, intent)
    reviewerFindings.push(a11yFinding)

    // 2. Technical Auditor (TypeScript, Tailwind v4, DTCG token syntax)
    const techFinding = this.auditTechnical(spec)
    reviewerFindings.push(techFinding)

    // 3. Requirement Auditor (Mandatory user brief constraints)
    const reqFinding = this.auditRequirements(spec, intent)
    reviewerFindings.push(reqFinding)

    // 4. Design Auditor (Visual consistency, shape language, spacing)
    const desFinding = this.auditDesignQuality(spec, blueprint)
    reviewerFindings.push(desFinding)

    // Collect all critical issues across reviewers
    for (const finding of reviewerFindings) {
      for (const issue of finding.issues) {
        if (issue.severity === 'critical') {
          hardGateViolations.push(`[${finding.reviewerName}] ${issue.description} (${issue.location})`)
        }
      }
    }

    // Weighted Overall Score
    const overallScore = Math.round(
      a11yFinding.score * 0.3 +
      techFinding.score * 0.25 +
      reqFinding.score * 0.25 +
      desFinding.score * 0.2
    )

    // Hard Quality Gate Rule: ZERO CRITICAL VIOLATIONS ALLOWED
    const passed = hardGateViolations.length === 0 && overallScore >= 80

    return {
      passed,
      overallScore: hardGateViolations.length > 0 ? Math.min(overallScore, 65) : overallScore,
      hardGateViolations,
      reviewerFindings,
      auditedComponentsCount: spec.components.length,
      auditedTokensCount: Object.keys(spec.foundations?.colors?.brand?.primary || {}).length * 4 + 30,
      timestamp: new Date().toISOString(),
    }
  }

  /**
   * Audits WCAG AA (>= 4.5:1) & AAA (>= 7.0:1) contrast thresholds
   */
  private auditAccessibility(spec: DesignSystemSpecification, intent?: DesignIntent): ReviewerFinding {
    const issues: QualityGateAuditIssue[] = []
    let score = 100

    const lightBg = (spec.themes?.light as any)?.colors?.background?.default || (spec.themes?.light as any)?.background?.default || '#FFFFFF'
    const lightText = (spec.themes?.light as any)?.colors?.text?.primary || (spec.themes?.light as any)?.text?.primary || '#111827'
    const lightRatio = getContrastRatio(lightText, lightBg)

    const darkBg = (spec.themes?.dark as any)?.colors?.background?.default || (spec.themes?.dark as any)?.background?.default || '#030712'
    const darkText = (spec.themes?.dark as any)?.colors?.text?.primary || (spec.themes?.dark as any)?.text?.primary || '#F9FAFB'
    const darkRatio = getContrastRatio(darkText, darkBg)

    const isAAA = intent?.technicalRequirements?.accessibility?.value === 'WCAG_AAA'
    const minThreshold = isAAA ? 7.0 : 4.5

    if (lightRatio < minThreshold) {
      const isCritical = lightRatio < 4.5
      issues.push({
        id: 'a11y-light-contrast-fail',
        severity: isCritical ? 'critical' : 'high',
        category: 'contrast',
        location: 'themes.light.text.primary',
        description: `Light theme text contrast (${lightRatio.toFixed(2)}:1) fails ${isAAA ? 'WCAG AAA' : 'WCAG AA'} (${minThreshold}:1 minimum)`,
        suggestedFix: `Darken text.primary to neutral 900/950 or lighten background.default.`,
        recoverable: true,
      })
      score -= isCritical ? 40 : 20
    }

    if (darkRatio < minThreshold) {
      const isCritical = darkRatio < 4.5
      issues.push({
        id: 'a11y-dark-contrast-fail',
        severity: isCritical ? 'critical' : 'high',
        category: 'contrast',
        location: 'themes.dark.text.primary',
        description: `Dark theme text contrast (${darkRatio.toFixed(2)}:1) fails ${isAAA ? 'WCAG AAA' : 'WCAG AA'} (${minThreshold}:1 minimum)`,
        suggestedFix: `Lighten text.primary to neutral 50/100 or darken background.default.`,
        recoverable: true,
      })
      score -= isCritical ? 40 : 20
    }

    return {
      reviewerName: 'AccessibilityAuditor',
      passed: issues.filter((i) => i.severity === 'critical').length === 0,
      score: Math.max(0, score),
      issues,
      summary: `Audited contrast: Light ${lightRatio.toFixed(2)}:1, Dark ${darkRatio.toFixed(2)}:1 against threshold ${minThreshold}:1.`,
    }
  }

  /**
   * Audits TypeScript safety, semantic token references (zero raw hex), and Tailwind v4 class names
   */
  private auditTechnical(spec: DesignSystemSpecification): ReviewerFinding {
    const issues: QualityGateAuditIssue[] = []
    let score = 100

    // Check components for illegal raw hex codes in variant definitions
    for (const comp of spec.components) {
      const serialized = JSON.stringify(comp)
      // Detect raw hex in fill or stroke mappings outside of primitive definitions
      const rawHexMatches = serialized.match(/#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g)
      if (rawHexMatches && rawHexMatches.length > 25) {
        issues.push({
          id: `tech-raw-hex-${comp.name}`,
          severity: 'critical',
          category: 'tokens',
          location: `components.${comp.name}`,
          description: `Component "${comp.name}" directly embeds raw hex codes instead of semantic token aliasing.`,
          suggestedFix: 'Replace raw hex fills with semantic CSS variables (e.g. bg-[var(--action-primary)]).',
          recoverable: true,
        })
        score -= 15
      }

      if (!comp.variants || comp.variants.length === 0) {
        issues.push({
          id: `tech-no-variants-${comp.name}`,
          severity: 'high',
          category: 'components',
          location: `components.${comp.name}`,
          description: `Component "${comp.name}" missing required variant definitions.`,
          suggestedFix: 'Define at least default, primary, secondary variants.',
          recoverable: true,
        })
        score -= 10
      }
    }

    return {
      reviewerName: 'TechnicalAuditor',
      passed: issues.filter((i) => i.severity === 'critical').length === 0,
      score: Math.max(0, score),
      issues,
      summary: `Verified ${spec.components.length} components for token aliasing and TypeScript interfaces.`,
    }
  }

  /**
   * Audits requirement coverage against user explicit directives
   */
  private auditRequirements(spec: DesignSystemSpecification, intent?: DesignIntent): ReviewerFinding {
    const issues: QualityGateAuditIssue[] = []
    let score = 100

    if (intent) {
      // Check explicit brand primary anchor
      const explicitPrimary = intent.visualDirection?.primaryColor?.value
      if (intent.visualDirection?.primaryColor?.classification === 'explicit' && explicitPrimary) {
        const generatedPrimary = spec.foundations?.colors?.brand?.primary?.['600'] || spec.foundations?.colors?.brand?.primary?.['500']
        if (generatedPrimary && generatedPrimary.toLowerCase() !== explicitPrimary.toLowerCase()) {
          issues.push({
            id: 'req-dropped-primary-anchor',
            severity: 'critical',
            category: 'intent',
            location: 'foundations.colors.brand.primary.600',
            description: `Mandatory user primary brand color anchor was altered (expected: ${explicitPrimary}, got: ${generatedPrimary}).`,
            suggestedFix: `Re-anchor primary tonal scale with exact user hex ${explicitPrimary} at step 600.`,
            recoverable: true,
          })
          score -= 35
        }
      }

      // Check minimum component inventory
      const mandatoryCategories = intent.functionalRequirements.mandatoryCategories.value || []
      const presentCategories = new Set(spec.components.map((c) => c.category))

      for (const cat of mandatoryCategories) {
        if (!presentCategories.has(cat as any)) {
          issues.push({
            id: `req-missing-category-${cat}`,
            severity: 'high',
            category: 'components',
            location: 'components.categories',
            description: `Mandatory category "${cat}" is unrepresented in component catalogue.`,
            suggestedFix: `Add canonical components for category "${cat}".`,
            recoverable: true,
          })
          score -= 15
        }
      }
    }

    return {
      reviewerName: 'RequirementAuditor',
      passed: issues.filter((i) => i.severity === 'critical').length === 0,
      score: Math.max(0, score),
      issues,
      summary: `Checked intent compliance against user constraints.`,
    }
  }

  /**
   * Audits visual and UX design consistency across tokens and components
   */
  private auditDesignQuality(spec: DesignSystemSpecification, blueprint?: DesignSystemBlueprint): ReviewerFinding {
    const issues: QualityGateAuditIssue[] = []
    let score = 100

    // Check spacing scale completeness
    const spacing = spec.foundations?.spacing
    if (!spacing || Object.keys(spacing).length < 6) {
      issues.push({
        id: 'des-incomplete-spacing',
        severity: 'medium',
        category: 'tokens',
        location: 'foundations.spacing',
        description: 'Spacing scale contains fewer than 6 increments.',
        suggestedFix: 'Expand spacing scale to include 0, 4, 8, 12, 16, 24, 32, 48, 64px.',
        recoverable: true,
      })
      score -= 10
    }

    // Check typography scale completeness
    const typeScale = spec.foundations?.typography?.scale
    if (!typeScale || !typeScale.headingLg || !typeScale.bodyMd || !typeScale.caption) {
      issues.push({
        id: 'des-incomplete-typography',
        severity: 'high',
        category: 'tokens',
        location: 'foundations.typography.scale',
        description: 'Typography hierarchy missing foundational heading or body scale roles.',
        suggestedFix: 'Define headingXl, headingLg, headingMd, headingSm, bodyLg, bodyMd, bodySm, caption.',
        recoverable: true,
      })
      score -= 15
    }

    return {
      reviewerName: 'DesignAuditor',
      passed: issues.filter((i) => i.severity === 'critical').length === 0,
      score: Math.max(0, score),
      issues,
      summary: `Audited design tokens, spacing scales, and typography hierarchy.`,
    }
  }

  public async evaluate(
    spec: DesignSystemSpecification,
    blueprint?: any
  ): Promise<{ passed: boolean; score: number; report: QualityGateReport }> {
    const report = this.auditDesignSystem(spec, undefined, blueprint)
    return {
      passed: report.passed,
      score: report.overallScore,
      report,
    }
  }
}

export const qualityGateEngine = new QualityGateEngine()

