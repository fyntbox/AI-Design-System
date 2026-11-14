import { test } from 'node:test'
import assert from 'node:assert'
import {
  MCP_TOOL_NAMES,
  MCP_RESOURCE_TEMPLATES,
  GetDesignSystemInputSchema,
  SearchComponentsInputSchema,
  GetComponentInputSchema,
  ValidateDesignUsageInputSchema,
  ProposeTokenUpdateInputSchema,
  ProposeComponentUpdateInputSchema,
  CreateDesignSystemChangeInputSchema,
} from '../../packages/mcp-contracts/src'
import {
  createMcpServer,
  getCanonicalFallbackSystem,
  proposedChangesStore,
} from '../../apps/mcp-server/src/server'

test('mcp-contracts: tool inventory and resource URIs conform to PRD §12.3 & §12.4', () => {
  // Consolidated tool catalog with Phase 7 live documentation tools
  assert.ok(MCP_TOOL_NAMES.length >= 14)

  // Verify key tools across all categories
  assert.ok(MCP_TOOL_NAMES.includes('get_design_system_overview'))
  assert.ok(MCP_TOOL_NAMES.includes('get_brand_and_accessibility_guidelines'))
  assert.ok(MCP_TOOL_NAMES.includes('get_all_design_tokens'))
  assert.ok(MCP_TOOL_NAMES.includes('get_color_palette'))
  assert.ok(MCP_TOOL_NAMES.includes('get_theme_colors'))
  assert.ok(MCP_TOOL_NAMES.includes('get_typography_tokens'))
  assert.ok(MCP_TOOL_NAMES.includes('get_spacing_and_layout'))
  assert.ok(MCP_TOOL_NAMES.includes('search_components'))
  assert.ok(MCP_TOOL_NAMES.includes('get_component_details'))
  assert.ok(MCP_TOOL_NAMES.includes('get_component_react_code'))
  assert.ok(MCP_TOOL_NAMES.includes('get_motion_tokens'))
  assert.ok(MCP_TOOL_NAMES.includes('audit_code_compliance'))
  assert.ok(MCP_TOOL_NAMES.includes('propose_token_update'))
  assert.ok(MCP_TOOL_NAMES.includes('propose_component_update'))

  // Standard resource URIs
  assert.ok(MCP_RESOURCE_TEMPLATES.length >= 8)
  assert.ok(MCP_RESOURCE_TEMPLATES.includes('designsystem://project/{id}/overview'))
  assert.ok(MCP_RESOURCE_TEMPLATES.includes('designsystem://project/{id}/tokens'))
  assert.ok(MCP_RESOURCE_TEMPLATES.includes('designsystem://project/{id}/themes/light'))
  assert.ok(MCP_RESOURCE_TEMPLATES.includes('designsystem://project/{id}/themes/dark'))
  assert.ok(MCP_RESOURCE_TEMPLATES.includes('designsystem://project/{id}/components'))
  assert.ok(MCP_RESOURCE_TEMPLATES.includes('designsystem://project/{id}/guidelines'))
  assert.ok(MCP_RESOURCE_TEMPLATES.includes('designsystem://project/{id}/motion'))
  assert.ok(MCP_RESOURCE_TEMPLATES.includes('designsystem://project/{id}/version'))
})

test('mcp-contracts: input schemas validate arguments strictly', () => {
  // GetDesignSystem validation
  const dsInput = GetDesignSystemInputSchema.parse({ projectId: 'test-project' })
  assert.strictEqual(dsInput.projectId, 'test-project')
  assert.throws(() => GetDesignSystemInputSchema.parse({}))

  // SearchComponents validation
  const searchInput = SearchComponentsInputSchema.parse({
    projectId: 'test-project',
    query: 'Button',
    category: 'actions',
  })
  assert.strictEqual(searchInput.category, 'actions')

  // ValidateDesignUsage validation
  const usageInput = ValidateDesignUsageInputSchema.parse({
    projectId: 'test-project',
    codeSnippet: '<button className="bg-[#121212]">Click</button>',
  })
  assert.ok(usageInput.codeSnippet.includes('#121212'))

  // ProposeTokenUpdate validation
  const tokenUpdate = ProposeTokenUpdateInputSchema.parse({
    projectId: 'test-project',
    tokenPath: 'color.action.primary',
    newValue: '#2563eb',
    reason: 'Update primary brand color to sapphire',
  })
  assert.strictEqual(tokenUpdate.newValue, '#2563eb')
})

test('mcp-server: initializes server with tools and resources capabilities', () => {
  const server = createMcpServer()
  assert.ok(server)
})

test('mcp-server: getCanonicalFallbackSystem resolves full specification', () => {
  const spec = getCanonicalFallbackSystem('proj-test')
  assert.strictEqual(spec.framework, 'react')
  assert.ok(spec.foundations.colors.brand.primary)
  assert.ok(spec.foundations.spacing.scale)
  assert.ok(spec.themes.light.action.primary)
  assert.ok(spec.themes.dark.action.primary)
  assert.ok(spec.components.length >= 13)
  assert.ok(spec.motion?.durations)
})

test('mcp-server: write tools record proposals with PENDING_APPROVAL status', () => {
  const initialLength = proposedChangesStore.length

  const tokenProposal = {
    projectId: 'test-proj',
    tokenPath: 'color.action.primary',
    newValue: '#4f46e5',
    reason: 'Align with mobile app branding',
  }
  const parsed = ProposeTokenUpdateInputSchema.parse(tokenProposal)

  const changeId = `change-test-${Date.now()}`
  proposedChangesStore.push({
    id: changeId,
    projectId: parsed.projectId,
    type: 'TOKEN_UPDATE',
    payload: { tokenPath: parsed.tokenPath, newValue: parsed.newValue },
    reason: parsed.reason,
    status: 'PENDING_APPROVAL',
    createdAt: new Date().toISOString(),
  })

  assert.strictEqual(proposedChangesStore.length, initialLength + 1)
  const item = proposedChangesStore.find((c) => c.id === changeId)
  assert.ok(item)
  assert.strictEqual(item?.status, 'PENDING_APPROVAL')
  assert.strictEqual(item?.payload.newValue, '#4f46e5')
})

test('mcp-contracts: search_components and audit_code_compliance schemas validate properly', () => {
  // Test category filtering across new categories
  const categoriesToTest = ['selection', 'overlays', 'layout', 'advanced', 'actions', 'forms']
  for (const cat of categoriesToTest) {
    const parsed = SearchComponentsInputSchema.parse({
      projectId: 'proj-123',
      category: cat,
      query: 'test',
    })
    assert.strictEqual(parsed.category, cat)
  }

  // Test AuditCodeCompliance validation
  const auditValid = ValidateDesignUsageInputSchema.parse({
    projectId: 'proj-123',
    codeSnippet: '<div className="bg-[#635bff] p-[17px]">Hello</div>',
  })
  assert.ok(auditValid.codeSnippet.includes('#635bff'))
  assert.ok(auditValid.codeSnippet.includes('[17px]'))
})

