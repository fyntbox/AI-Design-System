import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { generateDesignSystemBundle } from '@ds-os/code-generator'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params

  try {
    const spec = getProjectDesignSystemSpec(projectId)
    const { zipBuffer } = await generateDesignSystemBundle(spec)

    const sanitizedName = spec.name.toLowerCase().replace(/[^a-z0-9]/g, '-')
    const filename = `${sanitizedName}-v${spec.version || '1.0.0'}.zip`

    return new Response(zipBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': zipBuffer.byteLength.toString(),
      },
    })
  } catch (err: any) {
    console.error('[API ZIP Export] Failed to build zip:', err)
    return new Response(JSON.stringify({ error: 'Failed to build zip archive', details: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

