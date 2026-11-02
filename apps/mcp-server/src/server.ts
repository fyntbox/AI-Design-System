import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
import { prisma } from '@ds-os/database'
import {
  MCP_TOOL_NAMES,
  GetDesignSystemInputSchema,
  SearchComponentsInputSchema,
  GetComponentInputSchema,
  ValidateDesignUsageInputSchema,
} from '@ds-os/mcp-contracts'

const server = new Server(
  {
    name: 'design-system-os',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
)

/**
 * List available tools for AI coding agents (Cursor, Claude Code, Antigravity, etc.)
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'get_design_system',
        description: 'Retrieves the complete canonical design system for a project',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: { type: 'string', description: 'The project ID' },
          },
          required: ['projectId'],
        },
      },
      {
        name: 'get_design_tokens',
        description: 'Retrieves all design tokens (colors, typography, spacing, radius)',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: { type: 'string', description: 'The project ID' },
            category: {
              type: 'string',
              enum: ['PRIMITIVE', 'SEMANTIC', 'COMPONENT'],
              description: 'Optional filter by category',
            },
          },
          required: ['projectId'],
        },
      },
      {
        name: 'search_components',
        description: 'Searches for components in the design system by name or category',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: { type: 'string', description: 'The project ID' },
            query: { type: 'string', description: 'Component name or search query' },
            category: { type: 'string', description: 'Optional component category filter' },
          },
          required: ['projectId', 'query'],
        },
      },
      {
        name: 'get_component',
        description: 'Retrieves full specification, anatomy, and code for a specific component',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: { type: 'string', description: 'The project ID' },
            componentName: { type: 'string', description: 'Name of the component e.g. "Button"' },
          },
          required: ['projectId', 'componentName'],
        },
      },
      {
        name: 'validate_design_usage',
        description: 'Validates code snippet against connected design tokens and components',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: { type: 'string', description: 'The project ID' },
            codeSnippet: { type: 'string', description: 'Code snippet to validate' },
          },
          required: ['projectId', 'codeSnippet'],
        },
      },
    ],
  }
})

/**
 * Tool execution handler
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params

  try {
    switch (name) {
      case 'get_design_system': {
        const parsed = GetDesignSystemInputSchema.parse(args)
        const ds = await prisma.designSystem.findUnique({
          where: { projectId: parsed.projectId },
          include: { tokens: true, components: true },
        })
        return {
          content: [{ type: 'text', text: JSON.stringify(ds, null, 2) }],
        }
      }

      case 'get_design_tokens': {
        const parsed = GetDesignSystemInputSchema.parse(args)
        const tokens = await prisma.designToken.findMany({
          where: {
            designSystem: { projectId: parsed.projectId },
          },
        })
        return {
          content: [{ type: 'text', text: JSON.stringify(tokens, null, 2) }],
        }
      }

      case 'search_components': {
        const parsed = SearchComponentsInputSchema.parse(args)
        const components = await prisma.componentDefinition.findMany({
          where: {
            designSystem: { projectId: parsed.projectId },
            name: { contains: parsed.query, mode: 'insensitive' },
          },
        })
        return {
          content: [{ type: 'text', text: JSON.stringify(components, null, 2) }],
        }
      }

      case 'get_component': {
        const parsed = GetComponentInputSchema.parse(args)
        const comp = await prisma.componentDefinition.findFirst({
          where: {
            designSystem: { projectId: parsed.projectId },
            name: { equals: parsed.componentName, mode: 'insensitive' },
          },
        })
        if (!comp) {
          throw new Error(`Component "${parsed.componentName}" not found`)
        }
        return {
          content: [{ type: 'text', text: JSON.stringify(comp, null, 2) }],
        }
      }

      case 'validate_design_usage': {
        const parsed = ValidateDesignUsageInputSchema.parse(args)
        // Check for hardcoded hex colors or arbitrary spacing
        const hardcodedHex = parsed.codeSnippet.match(/#[0-9A-Fa-f]{3,8}/g) || []
        const hasViolations = hardcodedHex.length > 0
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  valid: !hasViolations,
                  violations: hardcodedHex.map((hex) => ({
                    type: 'HARDCODED_HEX_COLOR',
                    value: hex,
                    suggestion: 'Replace with semantic token: var(--color-*)',
                  })),
                },
                null,
                2
              ),
            },
          ],
        }
      }

      default:
        throw new Error(`Unknown tool: ${name}`)
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return {
      isError: true,
      content: [{ type: 'text', text: `Error executing ${name}: ${message}` }],
    }
  }
})

/**
 * List available resources
 */
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'designsystem://project/{id}/overview',
        name: 'Design System Overview',
        mimeType: 'application/json',
      },
      {
        uri: 'designsystem://project/{id}/tokens',
        name: 'Design Tokens',
        mimeType: 'application/json',
      },
      {
        uri: 'designsystem://project/{id}/components',
        name: 'Component Library',
        mimeType: 'application/json',
      },
    ],
  }
})

/**
 * Read specific resource
 */
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const uri = request.params.uri
  const match = uri.match(/^designsystem:\/\/project\/([^/]+)\/(.+)$/)

  if (!match) {
    throw new Error(`Invalid resource URI: ${uri}`)
  }

  const [, projectId, resourceType] = match

  if (resourceType === 'overview') {
    const ds = await prisma.designSystem.findUnique({
      where: { projectId },
    })
    return {
      contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(ds, null, 2) }],
    }
  }

  if (resourceType === 'tokens') {
    const tokens = await prisma.designToken.findMany({
      where: { designSystem: { projectId } },
    })
    return {
      contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(tokens, null, 2) }],
    }
  }

  if (resourceType === 'components') {
    const components = await prisma.componentDefinition.findMany({
      where: { designSystem: { projectId } },
    })
    return {
      contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(components, null, 2) }],
    }
  }

  throw new Error(`Unknown resource type: ${resourceType}`)
})

async function run() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
  console.error('[MCP Server] Design System OS MCP Server running on stdio')
}

run().catch((err) => {
  console.error('[MCP Server] Fatal error:', err)
  process.exit(1)
})
