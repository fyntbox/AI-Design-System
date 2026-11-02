import { NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import {
  generateCssVariables,
  generateTailwindV4Theme,
  generateDtcgTokens,
  generateMotionCss,
  generateMotionReact,
  generateReactComponentSuite,
  generateDesignSystemDocs,
} from '@ds-os/code-generator'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const { searchParams } = new URL(req.url)
  const target = searchParams.get('target') // 'css' | 'tailwind' | 'dtcg' | 'motion' | 'react' | 'docs' | null (all)

  try {
    const spec = getProjectDesignSystemSpec(projectId)

    const files: Record<string, string> = {
      'styles/variables.css': generateCssVariables(spec),
      'styles/theme.css': generateTailwindV4Theme(spec),
      'tokens/tokens.dtcg.json': JSON.stringify(generateDtcgTokens(spec), null, 2),
      'styles/motion.css': generateMotionCss(spec),
      'motion/index.ts': generateMotionReact(spec),
      'docs/STYLE_GUIDE.md': generateDesignSystemDocs(spec),
    }

    // Add React components
    const reactFiles = generateReactComponentSuite(spec)
    for (const [name, content] of Object.entries(reactFiles)) {
      files[`components/${name}`] = content
    }

    if (target) {
      const filtered: Record<string, string> = {}
      for (const [path, content] of Object.entries(files)) {
        if (
          (target === 'css' && path.endsWith('variables.css')) ||
          (target === 'tailwind' && path.endsWith('theme.css')) ||
          (target === 'dtcg' && path.endsWith('tokens.dtcg.json')) ||
          (target === 'motion' && (path.includes('motion') || path.endsWith('motion.css'))) ||
          (target === 'react' && path.startsWith('components/')) ||
          (target === 'docs' && path.endsWith('STYLE_GUIDE.md'))
        ) {
          filtered[path] = content
        }
      }
      return NextResponse.json({
        projectId,
        name: spec.name,
        target,
        files: filtered,
      })
    }

    return NextResponse.json({
      projectId,
      name: spec.name,
      version: spec.version,
      fileCount: Object.keys(files).length,
      files,
    })
  } catch (err: any) {
    console.error('[API Export] Failed to generate code export:', err)
    return NextResponse.json(
      { error: 'Failed to generate code export', details: err.message },
      { status: 500 }
    )
  }
}

