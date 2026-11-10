import type { DesignSystemSpecification } from '@dso/schemas'

export function generateMcpIntegrationSection(spec: DesignSystemSpecification): string {
  const lines: string[] = []

  lines.push(`# 12. Model Context Protocol (MCP) Integration\n`)
  lines.push(`Design System OS exposes a live Model Context Protocol (MCP) server, empowering AI agents in Google Antigravity, Cursor, Claude Code, and Windsurf with real-time access to tokens, components, and documentation.\n`)

  lines.push(`## 12.1 MCP Client Setup\n`)
  lines.push('### Antigravity (`antigravity.json`)')
  lines.push('```json')
  lines.push('{')
  lines.push('  "mcpServers": {')
  lines.push('    "design-system-os": {')
  lines.push('      "command": "node",')
  lines.push('      "args": ["./scripts/mcp-stdio.js"],')
  lines.push(`      "env": { "PROJECT_ID": "${spec.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}" }`)
  lines.push('    }')
  lines.push('  }')
  lines.push('}')
  lines.push('```\n')

  lines.push(`## 12.2 Live MCP Documentation Resources\n`)
  lines.push('| Resource URI | Description |')
  lines.push('|---|---|')
  lines.push('| `design-system://manifest` | Returns system ID, version, and canonical hash |')
  lines.push('| `design-system://foundations` | Complete token dictionary and scales |')
  lines.push('| `design-system://foundations/colors` | Primitive and semantic color collections |')
  lines.push('| `design-system://themes/light` | Light theme tokens with resolved hex values |')
  lines.push('| `design-system://themes/dark` | Dark theme tokens with resolved hex values |')
  lines.push('| `design-system://components` | Complete component catalog and categories |')
  lines.push('| `design-system://components/:name` | Exact component dimensions, padding, and props |')
  lines.push('| `design-system://documentation` | Complete master markdown documentation |')
  lines.push('| `design-system://documentation/developer-guide` | Implementation guidelines for engineers |')
  lines.push('| `design-system://documentation/ai-agent-guide` | Machine-readable instructions for agents |\n')

  lines.push(`## 12.3 Available MCP Tools Catalog\n`)
  lines.push('| Tool Name | Description | Output |')
  lines.push('|---|---|---|')
  lines.push('| `get_design_system` | Retrieves complete design system overview | JSON specification |')
  lines.push('| `get_design_tokens` | Queries tokens by layer (primitive/semantic) | Filtered token items |')
  lines.push('| `get_component` | Retrieves specific component definition | Component specification |')
  lines.push('| `get_component_dimensions` | Returns 4-way padding, height, and hit areas | Exact numerical dimensions |')
  lines.push('| `get_component_spacing` | Returns icon-to-label and internal gaps | Spacing specification |')
  lines.push('| `get_component_usage` | Returns component do\'s and don\'ts | Usage guidelines |')
  lines.push('| `get_documentation` | Retrieves rendered documentation section | Markdown / HTML |')
  lines.push('| `validate_design_system_compliance` | Audits code for raw hex & ad-hoc spacing | Compliance report |\n')

  return lines.join('\n')
}

