import { NextRequest, NextResponse } from 'next/server'
import {
  normalizeDesignInput,
  analyzeDesignIntent,
  evaluateClarificationNeed,
  recordClarificationAnswers,
  createDesignStrategy,
  buildDesignSystemBlueprint,
  validateBlueprint,
} from '@ds-os/ai-engine'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))

    const rawPrompt = body.prompt || body.description || body.rawPrompt
    if (!rawPrompt || typeof rawPrompt !== 'string' || !rawPrompt.trim()) {
      return NextResponse.json(
        { error: 'Prompt description is required to analyze intent' },
        { status: 400, headers: CORS_HEADERS }
      )
    }

    // 1. Normalize input
    const manifest = normalizeDesignInput({
      rawPrompt,
      projectName: body.projectName,
      platform: body.platform,
      framework: body.framework,
      styling: body.styling,
      themePreference: body.themePreference,
      references: body.references,
      existingDesignSystemId: body.existingDesignSystemId,
    })

    // 2. Extract structured intent with field-level classification & confidence
    let intent = await analyzeDesignIntent(manifest)

    // 3. If user submitted clarification answers, apply them
    if (body.clarificationAnswers && typeof body.clarificationAnswers === 'object') {
      intent = recordClarificationAnswers(manifest.requestId, body.clarificationAnswers, intent)
    }

    // 4. Assess risk and clarification need
    const clarification = evaluateClarificationNeed(intent, manifest)

    // 5. Synthesize Design Strategy
    const strategy = await createDesignStrategy(intent)

    // 6. Build Blueprint Contract
    const blueprint = buildDesignSystemBlueprint(intent, strategy)

    // 7. Validate Blueprint Contract
    const validation = validateBlueprint(blueprint)

    return NextResponse.json(
      {
        success: true,
        manifest,
        intent,
        clarification,
        strategy,
        blueprint,
        validation,
      },
      { headers: CORS_HEADERS }
    )
  } catch (err: any) {
    console.error('[Intent Analysis API] Error:', err)
    return NextResponse.json(
      { error: err.message || 'Intent analysis failed' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}

