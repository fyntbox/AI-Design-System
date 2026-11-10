import {
  type DesignSystemSpecification,
  type ComponentSpecification,
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
  generateHarmonious11StepScale,
} from '@dso/design-system-core'
import {
  type QualityGateReport,
  type QualityGateAuditIssue,
  qualityGateEngine,
} from './quality-gates'
import type { ProductIntent as DesignIntent, StrategyBlueprint as DesignSystemBlueprint } from '@dso/schemas'

export interface RefinementResult {
  success: boolean
  attempts: number
  repairedSpecification: DesignSystemSpecification
  appliedRepairs: string[]
  remainingIssues: QualityGateAuditIssue[]
  finalReport: QualityGateReport
}

export class RefinementController {
  /**
   * Performs bounded, targeted repair on failing design system artifacts
   * without destabilizing or regenerating unaffected components.
   */
  public async executeTargetedRefinement(
    spec: DesignSystemSpecification,
    initialReport: QualityGateReport,
    intent?: any,
    blueprint?: any,
    maxAttempts: number = 3
  ): Promise<RefinementResult> {
    let currentSpec: DesignSystemSpecification = JSON.parse(JSON.stringify(spec))
    let currentReport = initialReport
    const appliedRepairs: string[] = []
    let attempt = 0

    while (!currentReport.passed && attempt < maxAttempts) {
      attempt++
      console.log(`[RefinementController] Starting targeted repair loop attempt ${attempt}/${maxAttempts}...`)

      // Collect issues from all reviewers
      const allIssues = currentReport.reviewerFindings.flatMap((f) => f.issues)
      const criticalOrHigh = allIssues.filter((i) => i.severity === 'critical' || i.severity === 'high')

      for (const issue of criticalOrHigh) {
        // 1. Repair: WCAG Text Contrast Failure
        if (issue.category === 'contrast') {
          if (issue.location.includes('light')) {
            const lightColors = (currentSpec.themes.light as any).colors || (currentSpec.themes.light as any)
            if (!lightColors.text) lightColors.text = {}
            lightColors.text.primary = '#0F172A' // Slate 900 (16:1 contrast on white)
            if (!lightColors.background) lightColors.background = {}
            lightColors.background.default = '#FFFFFF'
            appliedRepairs.push(`Calibrated Light Theme text.primary to #0F172A to guarantee WCAG AA contrast.`)
          } else if (issue.location.includes('dark')) {
            const darkColors = (currentSpec.themes.dark as any).colors || (currentSpec.themes.dark as any)
            if (!darkColors.text) darkColors.text = {}
            darkColors.text.primary = '#F8FAFC' // Slate 50 (18:1 contrast on black)
            if (!darkColors.background) darkColors.background = {}
            darkColors.background.default = '#020617' // Slate 950
            appliedRepairs.push(`Calibrated Dark Theme text.primary to #F8FAFC to guarantee WCAG AA contrast.`)
          }
        }

        // 2. Repair: Dropped Explicit Primary Anchor
        if (issue.id === 'req-dropped-primary-anchor' && intent?.visualDirection?.primaryColor?.value) {
          const userHex = intent.visualDirection.primaryColor.value
          const reAnchoredScale = generateHarmonious11StepScale(userHex, '600')
          if (!currentSpec.foundations.colors) currentSpec.foundations.colors = {} as any
          if (!currentSpec.foundations.colors.brand) currentSpec.foundations.colors.brand = { primary: {}, secondary: {} } as any
          currentSpec.foundations.colors.brand.primary = reAnchoredScale
          appliedRepairs.push(`Re-anchored brand primary tonal scale with exact user directive: ${userHex}.`)
        }

        // 3. Repair: Missing Component Categories
        if (issue.id.startsWith('req-missing-category-')) {
          const catName = issue.location.split('.').pop() || 'feedback'
          const matchingCanonical = CANONICAL_COMPONENTS.filter((c) => c.category === catName)
          for (const comp of matchingCanonical) {
            if (!currentSpec.components.some((c) => c.name.toLowerCase() === comp.name.toLowerCase())) {
              currentSpec.components.push(JSON.parse(JSON.stringify(comp)))
              appliedRepairs.push(`Injected canonical component "${comp.name}" for category "${catName}".`)
            }
          }
        }

        // 4. Repair: Incomplete Typography Scale
        if (issue.id === 'des-incomplete-typography') {
          currentSpec.foundations.typography.scale = {
            headingXl: { fontSize: '36px', lineHeight: '44px', fontWeight: 700 },
            headingLg: { fontSize: '30px', lineHeight: '38px', fontWeight: 700 },
            headingMd: { fontSize: '24px', lineHeight: '32px', fontWeight: 600 },
            headingSm: { fontSize: '20px', lineHeight: '28px', fontWeight: 600 },
            bodyLg: { fontSize: '18px', lineHeight: '28px', fontWeight: 400 },
            bodyMd: { fontSize: '16px', lineHeight: '24px', fontWeight: 400 },
            bodySm: { fontSize: '14px', lineHeight: '20px', fontWeight: 400 },
            caption: { fontSize: '12px', lineHeight: '16px', fontWeight: 400 },
          } as any
          appliedRepairs.push('Synthesized complete 8-level typography hierarchy scale.')
        }
      }

      // Re-evaluate quality gate after targeted adjustments
      currentReport = qualityGateEngine.auditDesignSystem(currentSpec, intent, blueprint)
    }

    const remainingCritical = currentReport.reviewerFindings.flatMap((f) => f.issues).filter((i) => i.severity === 'critical')

    return {
      success: currentReport.passed,
      attempts: attempt,
      repairedSpecification: currentSpec,
      appliedRepairs,
      remainingIssues: remainingCritical,
      finalReport: currentReport,
    }
  }

  public async refine(
    spec: DesignSystemSpecification,
    review: { report?: QualityGateReport } | any,
    blueprint?: any
  ): Promise<{
    specification: DesignSystemSpecification
    finalReview: { passed: boolean; score: number; report: QualityGateReport }
  }> {
    const report = review.report || review
    const res = await this.executeTargetedRefinement(spec, report, undefined, blueprint)
    return {
      specification: res.repairedSpecification,
      finalReview: {
        passed: res.finalReport.passed,
        score: res.finalReport.overallScore,
        report: res.finalReport,
      },
    }
  }
}

export const refinementController = new RefinementController()

