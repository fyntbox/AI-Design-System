import JSZip from 'jszip'
import type { ComponentSpecV2 } from '@ds-os/spec-schema'
import { compileComponentSpecToAst } from './ast-react-generator'
import { generateOfflineDocsHtml } from './offline-docs-generator'

export interface StandaloneExportBundleOptions {
  projectName: string
  version?: string
  tokensCss: string
  tailwindConfig?: string
  dtcgTokensJson: string
  figmaVariablesJson: string
  components: ComponentSpecV2[]
}

/**
 * Builds a complete standalone, zero-dependency distribution ZIP archive (Blueprint 1 Part 4)
 */
export async function buildStandaloneExportZip(
  options: StandaloneExportBundleOptions
): Promise<Buffer> {
  const zip = new JSZip()
  const version = options.version || '2.0.0'
  const root = zip.folder(`${options.projectName}-v${version}`) || zip

  // 1. Distribution Assets (dist/)
  const dist = root.folder('dist')
  if (dist) {
    dist.file('ads.min.css', options.tokensCss)
    dist.file('tokens.json', options.dtcgTokensJson)
    dist.file('figma-variables.json', options.figmaVariablesJson)
    if (options.tailwindConfig) {
      dist.file('tailwind.theme.css', options.tailwindConfig)
    }
  }

  // 2. React 19 Components (src/components/)
  const src = root.folder('src')
  const componentsFolder = src?.folder('components')
  const barrelExports: string[] = []

  for (const comp of options.components) {
    const compBundle = compileComponentSpecToAst(comp)
    const folder = componentsFolder?.folder(comp.name)
    if (folder) {
      folder.file(`${comp.name}.tsx`, compBundle.componentCode)
      folder.file(`${comp.name}.types.ts`, compBundle.typesCode)
      folder.file(`${comp.name}.stories.tsx`, compBundle.storiesCode)
      folder.file(`${comp.name}.test.tsx`, compBundle.testCode)
      folder.file('index.ts', `export * from './${comp.name}';\nexport * from './${comp.name}.types';\n`)
    }
    barrelExports.push(`export * from './components/${comp.name}';`)
  }

  if (src) {
    src.file('index.ts', barrelExports.join('\n') + '\n')
  }

  // 3. Offline Living Documentation (docs/index.html)
  const docs = root.folder('docs')
  if (docs) {
    const html = generateOfflineDocsHtml({
      title: `${options.projectName} Design System`,
      version,
      tokensCss: options.tokensCss,
      components: options.components,
    })
    docs.file('index.html', html)
  }

  // 4. README & Package Metadata
  root.file(
    'README.md',
    `# ${options.projectName} (ADS v${version})

Self-contained distribution bundle exported from **Design System OS**.

## Quickstart

1. **Import CSS Tokens**:
   \`\`\`html
   <link rel="stylesheet" href="dist/ads.min.css" />
   \`\`\`

2. **Offline Living Documentation**:
   Open \`docs/index.html\` directly in any browser (no server required).

3. **React 19 Components**:
   Component source code is located in \`src/components/\`. All components strictly adhere to WCAG 2.5.5 touch target envelopes (44px) and 4px baseline spatial rhythm with zero raw hex colors.
`
  )

  const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
  return buffer
}
