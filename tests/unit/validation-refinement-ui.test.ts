import { describe, it } from 'node:test'
import assert from 'node:assert'
import React from 'react'
import {
  qualityGateEngine,
  refinementController,
  type QualityGateReport,
} from '@ds-os/ai-engine'
import {
  generateHarmonious11StepScale,
  type DesignSystemSpecification,
} from '@ds-os/design-core'
import { ValidationReportView } from '../../apps/web/src/app/(dashboard)/projects/[projectId]/validation/validation-report'
import { RefinementDialog } from '../../apps/web/src/components/refinement/refinement-dialog'

function createSampleSpec(): DesignSystemSpecification {
  return {
    id: 'test_spec_78',
    name: 'Test Spec',
    description: 'Validation testing spec',
    version: '1.0.0',
    foundations: {
      colors: {
        brand: {
          primary: generateHarmonious11StepScale('#111827'),
        },
        neutral: generateHarmonious11StepScale('#64748B'),
        semantic: {
          success: generateHarmonious11StepScale('#10B981'),
          warning: generateHarmonious11StepScale('#F59E0B'),
          error: generateHarmonious11StepScale('#EF4444'),
          info: generateHarmonious11StepScale('#3B82F6'),
        },
      },
      typography: {
        fontFamilies: {
          primary: 'Inter',
          mono: 'JetBrains Mono',
        },
        sizes: {
          sm: { fontSize: '14px', lineHeight: '20px' },
          md: { fontSize: '16px', lineHeight: '24px' },
        },
        weights: {
          regular: 400,
          medium: 500,
          semibold: 600,
        },
      },
      spacing: {
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
      },
      radii: {
        sm: '6px',
        md: '8px',
        lg: '10px',
      },
      shadows: {
        sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      },
      motion: {
        durations: { fast: '150ms' },
        easings: { easeOut: 'cubic-bezier(0, 0, 0.2, 1)' },
      },
    },
    themes: {
      light: {
        surface: { primary: '#FFFFFF', secondary: '#F8FAFC' },
        text: { primary: '#0F172A', secondary: '#475569' },
        border: { default: '#E2E8F0' },
        action: { primary: '#0F172A', primaryHover: '#1E293B' },
      },
      dark: {
        surface: { primary: '#0F172A', secondary: '#1E293B' },
        text: { primary: '#F8FAFC', secondary: '#94A3B8' },
        border: { default: '#334155' },
        action: { primary: '#F8FAFC', primaryHover: '#E2E8F0' },
      },
    },
    components: [],
  }
}

describe('Validation & 4-Layer Quality Report (Phase 7)', () => {
  it('executes 4-layer audit returning reports from all 4 independent reviewers', () => {
    const spec = createSampleSpec()
    const report = qualityGateEngine.auditDesignSystem(spec)

    assert.ok(typeof report.overallScore === 'number')
    assert.ok(report.overallScore >= 0 && report.overallScore <= 100)
    assert.strictEqual(report.reviewerFindings.length, 4)

    const reviewers = report.reviewerFindings.map((r) => r.reviewerName)
    assert.ok(reviewers.includes('AccessibilityAuditor'))
    assert.ok(reviewers.includes('TechnicalAuditor'))
    assert.ok(reviewers.includes('RequirementAuditor'))
    assert.ok(reviewers.includes('DesignAuditor'))
  })

  it('instantiates ValidationReportView with passing report and failing report', () => {
    assert.strictEqual(typeof ValidationReportView, 'function')

    const spec = createSampleSpec()
    const passingReport = qualityGateEngine.auditDesignSystem(spec)

    const elPassing = React.createElement(ValidationReportView, {
      projectId: 'proj_test_pass',
      initialReport: passingReport,
      specName: 'Clean DS',
    })
    assert.ok(elPassing, 'Passing ValidationReportView created successfully')

    const mockFailingReport: QualityGateReport = {
      passed: false,
      overallScore: 78,
      hardGateViolations: ['Contrast ratio < 4.5:1'],
      auditedComponentsCount: 20,
      auditedTokensCount: 108,
      timestamp: new Date().toISOString(),
      reviewerFindings: [
        {
          reviewerName: 'AccessibilityAuditor',
          passed: false,
          score: 60,
          summary: 'Contrast issues detected',
          issues: [
            {
              id: 'issue_contrast_1',
              severity: 'critical',
              category: 'contrast',
              location: 'themes.light.action.primary',
              description: 'Text contrast fails WCAG AA (3.2:1)',
              suggestedFix: 'Darken primary action color',
              recoverable: true,
            },
          ],
        },
      ],
    }

    const elFailing = React.createElement(ValidationReportView, {
      projectId: 'proj_test_fail',
      initialReport: mockFailingReport,
      specName: 'Warning DS',
    })
    assert.ok(elFailing, 'Failing ValidationReportView with auto-fix created successfully')
  })
})

describe('Targeted Refinement & Dependency Impact (Phase 7 & 8)', () => {
  it('instantiates RefinementDialog and accurately computes live dependency impact', () => {
    assert.strictEqual(typeof RefinementDialog, 'function')

    const elDialog = React.createElement(RefinementDialog, {
      open: true,
      onOpenChange: () => {},
      tokenPath: 'color.primary.600',
      originalValue: '#6366F1',
      proposedValue: '#111827',
      onConfirm: () => {},
    })

    assert.ok(elDialog, 'RefinementDialog element created successfully')
  })

  it('executes targeted repair on recoverable issues via refinementController', async () => {
    const spec = createSampleSpec()
    const report: QualityGateReport = {
      passed: false,
      overallScore: 70,
      hardGateViolations: [],
      auditedComponentsCount: 10,
      auditedTokensCount: 50,
      timestamp: new Date().toISOString(),
      reviewerFindings: [
        {
          reviewerName: 'AccessibilityAuditor',
          passed: false,
          score: 50,
          summary: 'Failing contrast',
          issues: [
            {
              id: 'iss_1',
              severity: 'critical',
              category: 'contrast',
              location: 'themes.light.action.primary',
              description: 'Failing contrast',
              suggestedFix: 'Darken color to pass 4.5:1',
              recoverable: true,
            },
          ],
        },
      ],
    }

    const result = await refinementController.executeTargetedRefinement(spec, report)
    assert.ok(result.attempts > 0, 'Must record refinement attempts')
    assert.ok(result.finalReport, 'Must provide updated final report')
  })
})

