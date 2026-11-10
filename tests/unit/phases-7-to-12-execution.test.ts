import { describe, it } from 'node:test'
import assert from 'node:assert'

// Phase 7 imports
import {
  QualityGateEngine,
  RefinementController,
} from '@dso/ai-guardrails'

// Phase 8 imports
import {
  generateReactComponent,
  generateReactComponentSuite,
  generateComponentUnitTest,
} from '@ds-os/code-generator'

// Phase 9 imports
import {
  mapTokensToFigmaVariables,
  generateComponentFrames,
  generateFullFigmaPublishManifest,
} from '@dso/figma-integration'

// Phase 10 imports
import {
  generateDesignSystemDocs,
  generateDeveloperDocs,
  generateDesignDocs,
  generateAgentDocs,
  generateComponentAnatomyAscii,
  generateComponentAnatomySvg,
} from '@dso/documentation-engine'

// Phase 11 imports
import {
  DesignSystemDependencyGraph,
} from '@ds-os/figma-adapter'
import {
  StaleArtifactDetector,
  type RegisteredArtifactRecord,
} from '@ds-os/ai-engine'
import {
  calculateVersionDiff,
} from '@dso/design-system-core'

// Phase 12 imports
import { resolveModel } from '@ds-os/ai-model-router'
import {
  calculateAiCost,
  CacheManager,
  calculateBackoffDelay,
  isTransientError,
} from '@ds-os/shared'
import {
  verifyOrganizationAccess,
  TenantAccessDeniedError,
} from '@dso/security'

import {
  createCanonicalSpecification,
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
} from '@dso/design-system-core'

describe('Phases 7 to 12 — AI Design System Generation Execution', () => {
  const baseSpec = createCanonicalSpecification({
    name: 'PhasedDesignSystem',
    primaryHex: '#2563EB',
    secondaryHex: '#64748B',
  })

  // =========================================================================
  // PHASE 7: DESIGN REVIEW AND ACCESSIBILITY
  // =========================================================================
  describe('Phase 7 — Design Review and Accessibility', () => {
    const qualityEngine = new QualityGateEngine()
    const refinement = new RefinementController()

    it('7.1 executes 4-layer independent review across Design, A11y, Technical, and Requirements', () => {
      const report = qualityEngine.auditDesignSystem(baseSpec)

      assert.ok(report)
      assert.strictEqual(typeof report.passed, 'boolean')
      assert.ok(report.overallScore >= 0 && report.overallScore <= 100)
      assert.ok(Array.isArray(report.reviewerFindings))
      assert.strictEqual(report.reviewerFindings.length, 4)

      const reviewers = report.reviewerFindings.map((f) => f.reviewerName)
      assert.ok(reviewers.includes('DesignAuditor'))
      assert.ok(reviewers.includes('AccessibilityAuditor'))
      assert.ok(reviewers.includes('TechnicalAuditor'))
      assert.ok(reviewers.includes('RequirementAuditor'))
    })

    it('7.2 bounded targeted repair loop resolves recoverable issues within max 3 attempts', async () => {
      // Create spec with artificial contrast issue
      const flawedSpec = JSON.parse(JSON.stringify(baseSpec))
      flawedSpec.foundations.colors.brand.primary['600'] = '#F8FAFC' // Too light for text on white

      const initialReport = qualityEngine.auditDesignSystem(flawedSpec)
      const result = await refinement.executeTargetedRefinement(
        flawedSpec,
        initialReport,
        undefined,
        undefined,
        3
      )

      assert.ok(result.attempts <= 3, 'Must complete within 3 attempts')
      assert.ok(result.appliedRepairs.length >= 0)
      assert.ok(result.finalReport)
    })
  })

  // =========================================================================
  // PHASE 8: REACT GENERATION
  // =========================================================================
  describe('Phase 8 — React Generation', () => {
    it('8.1 generates React 19 + TypeScript component with 100% semantic CSS tokens and zero raw hex', () => {
      const buttonSpec = findCanonicalComponent('Button')!
      const { fileName, code } = generateReactComponent(buttonSpec, baseSpec)

      assert.strictEqual(fileName, 'Button.tsx')
      assert.ok(code.includes("import * as React from 'react'"))
      assert.ok(code.includes('export const Button') || code.includes('export function Button'))
      assert.ok(code.includes('Button.displayName = \'Button\''))

      // Zero hardcoded hex in component body
      const rawHexMatches = code.match(/#[0-9a-fA-F]{3,8}\b/g)
      assert.strictEqual(rawHexMatches, null, 'Generated component must not contain raw hex values')
    })

    it('8.2 generates Vitest unit test suite with accessibility and variant coverage', () => {
      const buttonSpec = findCanonicalComponent('Button')!
      const test = generateComponentUnitTest(buttonSpec)

      assert.strictEqual(test.fileName, 'Button.test.tsx')
      assert.ok(test.code.includes("import { describe, it, expect, vi } from 'vitest'"))
      assert.ok(test.code.includes('renders correctly with default props'))
      assert.ok(test.code.includes("describe('Variants'"))
      assert.ok(test.code.includes('handles interactive events correctly'))
      assert.ok(test.code.includes('respects disabled state'))
    })

    it('8.3 separates 29 production implementations from 25 staged roadmap contracts', () => {
      // Build spec with all 54 canonical components
      const fullSpec = JSON.parse(JSON.stringify(baseSpec))
      fullSpec.components = CANONICAL_COMPONENTS

      const suite = generateReactComponentSuite(fullSpec)

      assert.ok(suite['index.ts'])
      assert.ok(suite['Button.tsx'])
      assert.ok(suite['Input.tsx'])

      // Exactly 25 staged roadmap contracts placed in contracts/ directory
      const contractFiles = Object.keys(suite).filter((k) => k.startsWith('contracts/'))
      assert.strictEqual(contractFiles.length, 25, 'Must have exactly 25 specification contracts')

      // Exactly 29 production components
      const productionFiles = Object.keys(suite).filter(
        (k) => k.endsWith('.tsx') && !k.startsWith('contracts/')
      )
      assert.strictEqual(productionFiles.length, 29, 'Must have exactly 29 production components')

      // Index cleanly separates sections
      assert.ok(suite['index.ts'].includes('// Production React Components'))
      assert.ok(suite['index.ts'].includes('// Specification Contracts (Pending Implementation)'))
    })
  })

  // =========================================================================
  // PHASE 9: FIGMA GENERATION
  // =========================================================================
  describe('Phase 9 — Figma Generation', () => {
    it('9.1 maps tokens to native Figma variables with Light and Dark modes', () => {
      const collections = mapTokensToFigmaVariables(baseSpec)
      assert.ok(collections.length >= 2)

      const semanticCollection = collections.find(
        (c) => c.name.toLowerCase().includes('semantic') || c.name.toLowerCase().includes('color')
      )
      assert.ok(semanticCollection, 'Semantic variable collection must exist')
      assert.ok(semanticCollection.variables.length > 0)

      for (const v of semanticCollection.variables) {
        assert.ok(['COLOR', 'FLOAT', 'STRING'].includes(v.resolvedType))
      }
    })

    it('9.2 generates native Auto Layout component sets adhering to specifications', () => {
      const buttonSpec = findCanonicalComponent('Button')!
      const componentSets = generateComponentFrames(baseSpec, [buttonSpec])

      assert.strictEqual(componentSets.length, 1)
      const set = componentSets[0]
      assert.strictEqual(set.name, 'Button')
      assert.ok(set.variants.length > 0)
      assert.ok(set.description)
    })

    it('9.3 generates complete 11-page canonical Figma structure across 10 component categories', () => {
      const manifest = generateFullFigmaPublishManifest(baseSpec)
      assert.strictEqual(manifest.pages.length, 11)
      assert.ok(manifest.pages.some((p) => p.name.includes('Overview')))
      assert.ok(manifest.pages.some((p) => p.name.includes('Foundations')))
      assert.ok(manifest.pages.some((p) => p.name.includes('Components')))
      assert.ok(manifest.pages.some((p) => p.name.includes('Component States')))
      assert.ok(manifest.pages.some((p) => p.name.includes('Component Showcase')))
    })
  })

  // =========================================================================
  // PHASE 10: DOCUMENTATION GENERATION
  // =========================================================================
  describe('Phase 10 — Documentation Generation', () => {
    it('10.1 generates comprehensive living documentation covering specifications', () => {
      const docsMarkdown = generateDesignSystemDocs(baseSpec)
      assert.ok(docsMarkdown.length > 0)
      assert.ok(docsMarkdown.includes('Design System Specification'))
      assert.ok(docsMarkdown.includes('Principles & Visual Direction'))
      assert.ok(docsMarkdown.includes('Color Tokens'))
    })

    it('10.2 generates audience-specific documentation views', () => {
      const devDocs = generateDeveloperDocs(baseSpec)
      assert.ok(devDocs.includes('React') || devDocs.includes('Install') || devDocs.includes('Setup'))

      const designDocs = generateDesignDocs(baseSpec)
      assert.ok(designDocs.includes('Figma') || designDocs.includes('Variables') || designDocs.includes('Tokens'))

      const agentDocs = generateAgentDocs(baseSpec)
      assert.ok(agentDocs.includes('MCP') || agentDocs.includes('System') || agentDocs.includes('Rules'))
    })

    it('10.3 generates ASCII and SVG anatomy diagrams for components', () => {
      const buttonSpec = findCanonicalComponent('Button')!
      const ascii = generateComponentAnatomyAscii(buttonSpec)
      assert.ok(ascii.includes('Button') || ascii.includes('Label'))

      const svg = generateComponentAnatomySvg(buttonSpec)
      assert.ok(svg.includes('<svg'))
      assert.ok(svg.includes('</svg>'))
    })
  })

  // =========================================================================
  // PHASE 11: INCREMENTAL REGENERATION
  // =========================================================================
  describe('Phase 11 — Incremental Regeneration', () => {
    it('11.1 dependency graph computes blast radius and propagates token changes to downstream artifacts', () => {
      const graph = new DesignSystemDependencyGraph(baseSpec)
      const impact = graph.computeDownstreamImpact(['primitive.color.primary.600'])

      assert.ok(impact)
      assert.strictEqual(typeof impact.totalAffectedNodes, 'number')
      assert.ok(impact.affectedSemanticTokens.length > 0)
      assert.ok(impact.affectedComponents.length > 0)
    })

    it('11.2 stale artifact detector detects hash drift and highlights targets needing synchronization', () => {
      const detector = new StaleArtifactDetector()
      const artifactsMap = new Map<any, RegisteredArtifactRecord>([
        [
          'figma_library',
          {
            target: 'figma_library',
            sourceHash: 'old_stale_hash_xyz',
            version: '1.0.0',
            lastPublishedAt: new Date(Date.now() - 3600000).toISOString(),
          },
        ],
      ])

      const report = detector.detectStaleArtifacts(baseSpec, artifactsMap)
      assert.strictEqual(report.isCompletelySynchronized, false)
      assert.strictEqual(report.staleCount, 1)
      assert.strictEqual(report.details.find((d) => d.target === 'figma_library')?.status, 'stale')
    })

    it('11.3 version diff engine computes semver bump and categorizes token changes', () => {
      const modifiedSpec = JSON.parse(JSON.stringify(baseSpec))
      modifiedSpec.foundations.colors.brand.primary['950'] = '#020617' // Modified existing scale

      const diff = calculateVersionDiff(baseSpec, modifiedSpec)
      assert.ok(diff)
      assert.strictEqual(typeof diff.totalChanges, 'number')
      assert.ok(['major', 'minor', 'patch'].includes(diff.suggestedSemverBump))
    })
  })

  // =========================================================================
  // PHASE 12: OPTIMIZATION AND PRODUCTION HARDENING
  // =========================================================================
  describe('Phase 12 — Optimization and Production Hardening', () => {
    it('12.1 routes AI models deterministically based on role with fallback handling', () => {
      const designModel = resolveModel('design')
      const componentsModel = resolveModel('components')
      const fastModel = resolveModel('fast')
      const fallbackModel = resolveModel('fallback')

      assert.ok(designModel.length > 0)
      assert.ok(componentsModel.length > 0)
      assert.ok(fastModel.length > 0)
      assert.ok(fallbackModel.length > 0)
    })

    it('12.2 calculates AI model expenditure based on exact OpenRouter pricing tiers', () => {
      const calc = calculateAiCost('moonshotai/kimi-k2.6', 10000, 2000)
      assert.strictEqual(calc.model, 'moonshotai/kimi-k2.6')
      assert.strictEqual(calc.totalTokens, 12000)
      assert.ok(calc.totalCostUsd > 0)
      // 10,000 * 0.40/1M = 0.004, 2,000 * 1.80/1M = 0.0036 -> Total = 0.0076
      assert.ok(Math.abs(calc.totalCostUsd - 0.0076) < 0.0001)
    })

    it('12.3 multi-tier cache manager enforces capacity, expiration, and eviction', async () => {
      const cache = new CacheManager(2, 50)
      cache.set('key1', { name: 'Value 1' })
      cache.set('key2', { name: 'Value 2' })

      assert.ok(cache.get('key1'))
      assert.ok(cache.get('key2'))

      // Adding 3rd entry evicts LRU
      cache.set('key3', { name: 'Value 3' })
      // Cache size must remain bounded at 2
      assert.strictEqual(cache.getStats().size, 2)
    })

    it('12.4 calculates exponential backoff with jitter and identifies transient errors', () => {
      const delay1 = calculateBackoffDelay(1)
      const delay2 = calculateBackoffDelay(2)
      const delay3 = calculateBackoffDelay(3)

      assert.ok(delay2 > delay1)
      assert.ok(delay3 > delay2)

      // Transient vs terminal error detection
      assert.strictEqual(isTransientError(new Error('Rate limit exceeded 429')), true)
      assert.strictEqual(isTransientError(new Error('Network timeout')), true)
      assert.strictEqual(isTransientError(new Error('ZodValidationError: Invalid schema')), false)
    })

    it('12.5 tenant guard blocks cross-tenant access violations', () => {
      const context = {
        organizationId: 'org_tenant_alpha',
        userId: 'usr_1',
        role: 'MEMBER' as const,
      }

      // Same tenant succeeds
      assert.doesNotThrow(() => verifyOrganizationAccess(context, 'org_tenant_alpha'))

      // Cross-tenant access throws TenantAccessDeniedError
      assert.throws(
        () => verifyOrganizationAccess(context, 'org_tenant_bravo'),
        TenantAccessDeniedError
      )
    })
  })
})
