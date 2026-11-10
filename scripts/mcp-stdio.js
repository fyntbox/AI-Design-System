#!/usr/bin/env node

/**
 * Lightweight STDIO bridge for Design System OS MCP Server
 * Connects standard input/output (Claude Desktop / Cursor / Antigravity) to the unified Next.js MCP backend
 */
const readline = require('readline')

const NEXT_MCP_URL = process.env.NEXT_MCP_URL || 'http://localhost:3000/api/mcp'
const PROJECT_ID = process.env.PROJECT_ID || ''

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false,
})

rl.on('line', async (line) => {
  const trimmed = line.trim()
  if (!trimmed) return

  try {
    const payload = JSON.parse(trimmed)

    // Automatically inject PROJECT_ID if client called a tool without specifying it
    if (payload.method === 'tools/call' && payload.params) {
      if (!payload.params.arguments) {
        payload.params.arguments = {}
      }
      if (!payload.params.arguments.projectId && PROJECT_ID) {
        payload.params.arguments.projectId = PROJECT_ID
      }
    }

    const response = await fetch(NEXT_MCP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-project-id': PROJECT_ID,
      },
      body: JSON.stringify(payload),
    })

    const result = await response.json()
    process.stdout.write(JSON.stringify(result) + '\n')
  } catch (err) {
    const errorResponse = {
      jsonrpc: '2.0',
      id: null,
      error: {
        code: -32603,
        message:
          err.message && err.message.includes('ECONNREFUSED')
            ? `Cannot reach Next.js MCP server at ${NEXT_MCP_URL}. Ensure 'npm run dev' is running on port 3000.`
            : err.message || 'Bridge connection error to Next.js',
      },
    }
    process.stdout.write(JSON.stringify(errorResponse) + '\n')
  }
})

