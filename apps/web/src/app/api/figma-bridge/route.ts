import { NextResponse } from 'next/server'
import fs from 'node:fs'
import path from 'node:path'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
}

interface BridgeCommandRecord {
  id: string
  projectId: string
  type: string
  payload: any
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
  result?: any
  error?: string | null
  createdAt: string
  updatedAt: string
}

function getBridgeStorePath(): string {
  const dataDir = path.resolve(process.cwd(), '.data')
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }
  return path.join(dataDir, 'figma-bridge.json')
}

function readCommands(): BridgeCommandRecord[] {
  try {
    const file = getBridgeStorePath()
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf-8'))
    }
  } catch (err) {
    console.warn('[FigmaBridge] Failed to read commands store:', err)
  }
  return []
}

function writeCommands(commands: BridgeCommandRecord[]) {
  try {
    const file = getBridgeStorePath()
    fs.writeFileSync(file, JSON.stringify(commands, null, 2), 'utf-8')
  } catch (err) {
    console.error('[FigmaBridge] Failed to write commands store:', err)
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

/**
 * GET: Retrieve pending commands for Figma Plugin polling
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId') || 'default'
  const all = searchParams.get('all') === 'true'

  const commands = readCommands()
  const filtered = all
    ? commands.filter((c) => c.projectId === projectId)
    : commands.filter((c) => c.projectId === projectId && c.status === 'PENDING')

  return NextResponse.json(
    { success: true, commands: filtered },
    { headers: CORS_HEADERS }
  )
}

/**
 * POST: Enqueue new bridge command or update status
 */
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { action = 'enqueue', commandId, projectId = 'default', type, payload, status, result, error } = body

    const commands = readCommands()

    if (action === 'update' && commandId) {
      const idx = commands.findIndex((c) => c.id === commandId)
      const cmd = idx !== -1 ? commands[idx] : undefined
      if (cmd) {
        cmd.status = status || cmd.status
        if (result !== undefined) cmd.result = result
        if (error !== undefined) cmd.error = error
        cmd.updatedAt = new Date().toISOString()
        writeCommands(commands)
        return NextResponse.json({ success: true, command: cmd }, { headers: CORS_HEADERS })
      }
      return NextResponse.json({ error: 'Command not found' }, { status: 404, headers: CORS_HEADERS })
    }

    // Default: Enqueue new command
    const newCommand: BridgeCommandRecord = {
      id: `cmd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      projectId,
      type: type || 'PUBLISH_CANVAS',
      payload: payload || {},
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    commands.unshift(newCommand)
    // Keep max 100 recent commands
    if (commands.length > 100) commands.length = 100
    writeCommands(commands)

    return NextResponse.json(
      { success: true, command: newCommand },
      { status: 201, headers: CORS_HEADERS }
    )
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Bridge command processing failed' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}
