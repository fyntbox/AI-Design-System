import { test, describe } from 'node:test'
import assert from 'node:assert'
import {
  encryptFigmaToken,
  decryptFigmaToken,
  generatePkcePair,
  mapTokensToFigmaVariables,
  generateComponentFrame,
  detectFigmaDrift,
} from '@dso/figma-integration'
import {
  CANONICAL_MCP_RESOURCES,
  MCP_TOOLS_CATALOG,
  authenticateMcpRequest,
} from '@dso/mcp-core'
import { assembleDeterministicSpecification } from '@dso/generation-engine'

describe('Phase 7 — Integrations & MCP Architecture', () => {
  const testSecret = '0123456789abcdef0123456789abcdef' // 32-byte secret

  describe('@dso/figma-integration', () => {
    test('encrypts and decrypts OAuth access token using AES-256-GCM', () => {
      const token = 'figd_ABC123_test_access_token_XYZ'
      const encrypted = encryptFigmaToken(token, testSecret)

      assert.ok(encrypted)
      assert.notStrictEqual(encrypted, token)

      const decrypted = decryptFigmaToken(encrypted, testSecret)
      assert.strictEqual(decrypted, token)
    })

    test('generates cryptographically secure PKCE verifier and challenge', () => {
      const pkce = generatePkcePair()
      assert.ok(pkce.codeVerifier)
      assert.ok(pkce.codeChallenge)
      assert.strictEqual(pkce.codeChallengeMethod, 'S256')
      assert.ok(pkce.codeVerifier.length >= 43)
    })

    test('maps canonical design system tokens to Figma Variable Collections', () => {
      const spec = assembleDeterministicSpecification({ name: 'FigmaSyncTest' })
      const collections = mapTokensToFigmaVariables(spec)

      assert.ok(Array.isArray(collections))
      assert.ok(collections.length >= 2)
      const semanticColors = collections.find((c) => c.name.includes('Semantic'))
      assert.ok(semanticColors && semanticColors.variables.length > 0)
    })

    test('translates canonical component to Auto Layout frame definition', () => {
      const spec = assembleDeterministicSpecification({ name: 'FigmaFrameTest' })
      const button = spec.components.find((c) => c.name === 'Button')!
      const frame = generateComponentFrame(button, spec)

      assert.ok(frame)
      assert.ok(frame.name.includes('Variant=') || frame.name === 'Button')
      assert.ok(frame.layoutMode === 'HORIZONTAL' || frame.layoutMode === 'VERTICAL')
    })

    test('detects drift between design system tokens and remote canvas state', () => {
      const spec = assembleDeterministicSpecification({ name: 'DriftTest' })
      const baselineVariables = mapTokensToFigmaVariables(spec)

      const drift = detectFigmaDrift(spec, baselineVariables)
      assert.ok(drift)
      assert.strictEqual(drift.driftScore, 100)
      assert.strictEqual(drift.addedCount, 0)
      assert.strictEqual(drift.modifiedCount, 0)
      assert.strictEqual(drift.deletedCount, 0)
    })
  })

  describe('@dso/mcp-core', () => {
    test('exposes all canonical MCP resource templates with schema contracts', () => {
      assert.ok(CANONICAL_MCP_RESOURCES.length >= 10)
      const uris = CANONICAL_MCP_RESOURCES.map((r) => r.uriTemplate)

      assert.ok(uris.includes('designsystem://project/{id}/overview'))
      assert.ok(uris.includes('designsystem://project/{id}/tokens'))
      assert.ok(uris.includes('designsystem://project/{id}/foundations'))
      assert.ok(uris.includes('designsystem://project/{id}/themes/light'))
      assert.ok(uris.includes('designsystem://project/{id}/themes/dark'))
      assert.ok(uris.includes('designsystem://project/{id}/components'))
      assert.ok(uris.includes('designsystem://project/{id}/guidelines'))
      assert.ok(uris.includes('designsystem://project/{id}/motion'))
      assert.ok(uris.includes('designsystem://project/{id}/code'))
      assert.ok(uris.includes('designsystem://project/{id}/version'))
    })

    test('exposes consolidated catalog with parameters and descriptions', () => {
      assert.ok(MCP_TOOLS_CATALOG.length >= 14)
      const toolNames = MCP_TOOLS_CATALOG.map((t) => t.name)

      assert.ok(toolNames.includes('get_design_system_overview'))
      assert.ok(toolNames.includes('get_all_design_tokens'))
      assert.ok(toolNames.includes('search_components'))
      assert.ok(toolNames.includes('get_component_details'))
      assert.ok(toolNames.includes('get_component_react_code'))
      assert.ok(toolNames.includes('audit_code_compliance'))
      assert.ok(toolNames.includes('propose_token_update'))
    })

    test('validates Bearer token and enforces project scope via authenticateMcpRequest', () => {
      // 1. Missing header
      const missing = authenticateMcpRequest(undefined, 'project_alpha')
      assert.strictEqual(missing.authenticated, false)
      assert.ok(missing.error)

      // 2. Malformed header
      const malformed = authenticateMcpRequest('Basic 12345678', 'project_alpha')
      assert.strictEqual(malformed.authenticated, false)

      // 3. Valid bearer token
      const valid = authenticateMcpRequest('Bearer sec_key_9988776655443322', 'project_alpha')
      assert.strictEqual(valid.authenticated, true)
      assert.ok(valid.context)
      assert.strictEqual(valid.context?.role, 'AGENT')
    })
  })
})
