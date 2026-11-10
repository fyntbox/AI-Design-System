import { NextResponse } from 'next/server'
import { getProjectDesignSystemSpec, getProjectComponents } from '@/lib/job-store'
import {
  checkDocumentationFreshness,
  regenerateOutdatedDocumentation,
  validateDocumentation,
  generateMasterDocs,
  generateDeveloperDocs,
  generateAgentDocs,
} from '@dso/documentation-engine'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params

  try {
    const spec = getProjectDesignSystemSpec(projectId)
    const components = getProjectComponents(projectId)
    const fullSpec = { ...spec, components }
    const url = new URL(req.url)
    const target = url.searchParams.get('target') || 'master'

    const freshness = checkDocumentationFreshness(
      fullSpec as any,
      fullSpec.manifest?.hash,
      fullSpec.manifest?.updatedAt
    )
    const validation = validateDocumentation(fullSpec as any)

    let content = ''
    if (target === 'developer') {
      content = generateDeveloperDocs(fullSpec as any)
    } else if (target === 'agent') {
      content = generateAgentDocs(fullSpec as any)
    } else {
      content = generateMasterDocs(fullSpec as any)
    }

    return NextResponse.json({
      success: true,
      projectId,
      version: fullSpec.version || '1.0.0',
      sourceHash: fullSpec.manifest?.hash || validation.sourceHash,
      freshness,
      validation: {
        score: validation.score,
        valid: validation.valid,
        checks: validation.summary,
      },
      content,
    })
  } catch (err: any) {
    console.error('[API Documentation] Failed:', err)
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to resolve documentation' },
      { status: 500 }
    )
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params

  try {
    const spec = getProjectDesignSystemSpec(projectId)
    const components = getProjectComponents(projectId)
    const fullSpec = { ...spec, components }
    const result = regenerateOutdatedDocumentation(fullSpec as any)

    return NextResponse.json({
      success: true,
      projectId,
      regeneratedAt: result.regeneratedAt,
      sourceHash: result.sourceHash,
      version: result.version,
      sectionsUpdated: result.sectionsUpdated,
      validationReport: result.validationReport,
    })
  } catch (err: any) {
    console.error('[API Documentation Regenerate] Failed:', err)
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to regenerate documentation' },
      { status: 500 }
    )
  }
}

