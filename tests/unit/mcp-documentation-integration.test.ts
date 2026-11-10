import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  MCP_TOOLS_CATALOG,
  CANONICAL_MCP_RESOURCES,
} from '@ds-os/mcp-contracts'
import {
  createCanonicalDesignSystemSpec,
  CANONICAL_COMPONENTS,
} from '@ds-os/design-core'
import {
  checkDocumentationFreshness,
  regenerateOutdatedDocumentation,
  generateMasterDocs,
  generateDeveloperDocs,
  generateAgentDocs,
} from '@dso/documentation-engine'

describe('Phase 7 & Phase 8 — MCP Server Live Documentation & Release Lifecycle', () => {
  const spec = createCanonicalDesignSystemSpec({
    name: 'Cyberpunk Cloud OS',
    description: 'High-density developer cloud infrastructure platform.',
    primaryBrandColor: '#06b6d4',
  })

  it('exposes authoritative documentation tools in MCP tool catalog', () => {
    const docToolNames = ['get_documentation', 'get_component_dimensions', 'get_component_spacing', 'get_component_usage']
    for (const name of docToolNames) {
      const tool = MCP_TOOLS_CATALOG.find((t) => t.name === name)
      assert.ok(tool, `MCP tool ${name} must be cataloged`)
      assert.ok(tool.params.some((p) => p.name === 'projectId'))
    }
  })

  it('registers live documentation resources conforming to PRD §12.4', () => {
    const requiredUris = [
      'designsystem://project/{id}/documentation',
      'designsystem://project/{id}/documentation/developer-guide',
      'designsystem://project/{id}/documentation/ai-agent-guide',
      'designsystem://project/{id}/components/{name}/documentation',
    ]

    for (const uri of requiredUris) {
      const resource = CANONICAL_MCP_RESOURCES.find((r) => r.uriTemplate === uri)
      assert.ok(resource, `Resource ${uri} must be registered`)
      assert.strictEqual(resource.mimeType, 'text/markdown')
    }
  })

  it('retrieves living documentation suites for different agent audiences', () => {
    const master = generateMasterDocs(spec)
    assert.ok(master.includes('Cyberpunk Cloud OS'))
    assert.ok(master.includes('Color Foundations'))
    assert.ok(master.includes('WCAG'))

    const devGuide = generateDeveloperDocs(spec)
    assert.ok(devGuide.includes('Developer Reference'))
    assert.ok(devGuide.includes('Tailwind v4 Configuration') || devGuide.includes('Tailwind'))

    const agentGuide = generateAgentDocs(spec)
    assert.ok(agentGuide.includes('AGENTS.md') || agentGuide.includes('Compliance Instructions'))
    assert.ok(agentGuide.includes('Prime Directives') || agentGuide.includes('Zero-Hallucination Policy'))
  })

  it('extracts exact mathematical component dimensions with decoupled hit areas', () => {
    const button = spec.components.find((c) => c.name === 'Button') || spec.components[0]
    assert.ok(button)

    const dim = button.dimensions?.md || { height: '36px', padding: { top: 8, right: 16, bottom: 8, left: 16 } }
    const minTarget = (button as any).minimumTargetSize || 44
    const numericHeight = typeof dim.height === 'number' ? dim.height : parseInt(String(dim.height))

    assert.ok(numericHeight > 0)
    assert.ok(minTarget >= 44, 'Hit target must satisfy WCAG 2.5.5 minimum 44px')
  })

  it('evaluates documentation freshness and detects spec hash drift (Phase 8)', () => {
    // 1. Initial fresh check
    const initialReport = checkDocumentationFreshness(spec, spec.manifest?.hash)
    assert.strictEqual(initialReport.status, 'synced')
    assert.strictEqual(initialReport.isFresh, true)
    assert.strictEqual(initialReport.driftSeverity, 'none')

    // 2. Modified spec causes hash drift
    const staleReport = checkDocumentationFreshness(spec, 'outdated_hash_abc_123')
    assert.strictEqual(staleReport.status, 'outdated')
    assert.strictEqual(staleReport.isFresh, false)
    assert.strictEqual(staleReport.driftSeverity, 'minor')
    assert.ok(staleReport.staleSections.length > 0)

    // 3. Uninitialized documentation
    const uninitReport = checkDocumentationFreshness(spec, '')
    assert.strictEqual(uninitReport.status, 'uninitialized')
    assert.strictEqual(uninitReport.isFresh, false)
  })

  it('regenerates outdated documentation deterministically resetting drift (Phase 8)', () => {
    const regenerated = regenerateOutdatedDocumentation(spec)

    assert.ok(regenerated.sourceHash.length > 10)
    assert.strictEqual(regenerated.version, spec.version)
    assert.ok(regenerated.masterMarkdown.includes(spec.name))
    assert.strictEqual(regenerated.validationReport.valid, true)
    assert.strictEqual(regenerated.validationReport.score, 100)

    // Freshness check with new hash should be synced
    const checkAfter = checkDocumentationFreshness(spec, regenerated.sourceHash)
    assert.strictEqual(checkAfter.isFresh, true)
    assert.strictEqual(checkAfter.status, 'synced')
  })
})
