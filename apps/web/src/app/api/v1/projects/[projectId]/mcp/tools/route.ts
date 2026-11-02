import { NextResponse } from 'next/server'
import { MCP_TOOLS_CATALOG } from '@ds-os/mcp-contracts'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  return NextResponse.json({
    projectId,
    totalTools: MCP_TOOLS_CATALOG.length,
    tools: MCP_TOOLS_CATALOG,
  })
}
