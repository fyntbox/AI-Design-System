import { NextResponse } from 'next/server'
import { buildStandaloneExportZip, compileDtcgTokens } from '@ds-os/code-generator'


export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { projectName = 'ADS-Export', primaryColor = '#18181B' } = body

    const mockTokens = {
      color: {
        brand: {
          primary: { $value: primaryColor, $type: 'color' },
        },
        surface: {
          primary: { $value: { light: '#FFFFFF', dark: '#09090B' }, $type: 'color' },
        },
      },
      spacing: {
        sm: { $value: '8px', $type: 'dimension' },
        md: { $value: '16px', $type: 'dimension' },
      },
    }

    const compiled = compileDtcgTokens(mockTokens)

    const zipBuffer = await buildStandaloneExportZip({
      projectName,
      tokensCss: compiled.cssVariables,
      tailwindConfig: compiled.tailwindInline,
      dtcgTokensJson: JSON.stringify(mockTokens, null, 2),
      figmaVariablesJson: JSON.stringify(compiled.figmaVariablesPayload, null, 2),
      components: [],
    })

    return new Response(zipBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${projectName}-standalone.zip"`,
        'Content-Length': zipBuffer.byteLength.toString(),
      },
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Export bundle synthesis failed' },
      { status: 500 }
    )
  }
}
