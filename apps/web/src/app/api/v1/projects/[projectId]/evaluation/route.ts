import { NextRequest, NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { runRegressionBenchmarkSuite, evaluateSpecificationAgainstBenchmark, GOLDEN_BENCHMARK_PROMPTS } from '@ds-os/ai-engine'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const spec = getProjectDesignSystemSpec(projectId)

  const summary = runRegressionBenchmarkSuite(spec)

  return NextResponse.json(
    {
      success: true,
      projectId,
      ...summary,
    },
    { headers: CORS_HEADERS }
  )
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const spec = getProjectDesignSystemSpec(projectId)
  const body = await req.json().catch(() => ({}))

  if (body.promptId) {
    const prompt = GOLDEN_BENCHMARK_PROMPTS.find((p) => p.id === body.promptId)
    if (!prompt) {
      return NextResponse.json({ error: `Benchmark prompt ${body.promptId} not found` }, { status: 404, headers: CORS_HEADERS })
    }
    const result = evaluateSpecificationAgainstBenchmark(spec, prompt)
    return NextResponse.json({ success: true, evaluation: result }, { headers: CORS_HEADERS })
  }

  const summary = runRegressionBenchmarkSuite(spec)
  return NextResponse.json(
    {
      success: true,
      projectId,
      ...summary,
    },
    { headers: CORS_HEADERS }
  )
}

