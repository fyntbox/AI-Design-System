import type { ComponentSpecification, DesignSystemSpecification } from '@ds-os/design-core'
import { toKebabCase } from '@ds-os/design-core'

export interface CodeConnectOptions {
  fileKey?: string
  fileName?: string
  componentNodeId?: string
}

export interface GeneratedCodeConnectFile {
  fileName: string
  componentName: string
  code: string
}

/**
 * Generate canonical figma.config.json according to Figma Code Connect specifications
 */
export function generateFigmaConfigJson(): string {
  const config = {
    codeConnect: {
      include: ['src/components/ui/**/*.figma.tsx'],
    },
  }
  return JSON.stringify(config, null, 2)
}

/**
 * Generate a .figma.tsx mapping file linking a native Figma canvas component
 * to its React 19 + TypeScript implementation.
 */
export function generateCodeConnectMapping(
  comp: ComponentSpecification,
  options: CodeConnectOptions = {}
): GeneratedCodeConnectFile {
  const name = comp.name
  const kebabName = toKebabCase(name)
  const fileKey = options.fileKey || ':fileKey'
  const fileName = options.fileName || ':fileName'
  const nodeId = options.componentNodeId || ':nodeId'
  const figmaUrl = `https://www.figma.com/design/${fileKey}/${fileName}?node-id=${nodeId}`

  // 1. Build Variant enum mapping
  let variantEnumBlock = ''
  if (comp.variants && comp.variants.length > 0) {
    const enumEntries = comp.variants
      .map((v) => `        ${JSON.stringify(v)}: ${JSON.stringify(v)},`)
      .join('\n')
    variantEnumBlock = `      variant: figma.enum('Variant', {\n${enumEntries}\n      }),`
  }

  // 2. Build Size enum mapping
  let sizeEnumBlock = ''
  if (comp.sizes && comp.sizes.length > 0) {
    const enumEntries = comp.sizes
      .map((s) => `        ${JSON.stringify(s)}: ${JSON.stringify(s)},`)
      .join('\n')
    sizeEnumBlock = `      size: figma.enum('Size', {\n${enumEntries}\n      }),`
  }

  // 3. Build State enum/boolean mapping
  let stateBlock = ''
  if (comp.states && comp.states.length > 0) {
    const hasDisabled = comp.states.includes('disabled')
    if (hasDisabled) {
      stateBlock = `      disabled: figma.enum('State', {\n        Disabled: true,\n        Default: false,\n      }),`
    }
  }

  // 4. Content / Children mapping
  const contentProp = comp.category === 'actions' || comp.category === 'feedback' ? 'children' : 'label'
  const contentBlock = `      ${contentProp}: figma.string('Label'),`

  // Combine props block
  const propsLines = [variantEnumBlock, sizeEnumBlock, stateBlock, contentBlock]
    .filter(Boolean)
    .join('\n')

  // Build Example JSX
  const jsxProps = []
  if (variantEnumBlock) jsxProps.push('variant={props.variant}')
  if (sizeEnumBlock) jsxProps.push('size={props.size}')
  if (stateBlock) jsxProps.push('disabled={props.disabled}')

  const propsString = jsxProps.length > 0 ? ' ' + jsxProps.join(' ') : ''
  const exampleJsx =
    contentProp === 'children'
      ? `<${name}${propsString}>{props.children}</${name}>`
      : `<${name}${propsString} />`

  const code = `import React from 'react'
import { ${name} } from './${kebabName}'
import figma from '@figma/code-connect'

/**
 * Figma Code Connect mapping for ${name}.
 * Category: ${comp.category}
 * Connects native Figma Auto Layout component frame on canvas with React component code.
 */
figma.connect(
  ${name},
  '${figmaUrl}',
  {
    props: {
${propsLines}
    },
    example: (props) => (
      ${exampleJsx}
    ),
  }
)
`

  return {
    fileName: `${kebabName}.figma.tsx`,
    componentName: name,
    code,
  }
}

/**
 * Generate all Code Connect mapping files for a complete design system
 */
export function generateAllCodeConnectMappings(
  spec: DesignSystemSpecification,
  options: CodeConnectOptions = {}
): GeneratedCodeConnectFile[] {
  const components = spec.components || []
  return components.map((comp) => generateCodeConnectMapping(comp, options))
}

/**
 * Generate a complete Code Connect configuration and mappings bundle
 */
export function generateCodeConnectPackage(
  spec: DesignSystemSpecification,
  options: CodeConnectOptions = {}
): {
  config: { fileName: string; code: string }
  mappings: GeneratedCodeConnectFile[]
  instructions: string
} {
  const config = {
    fileName: 'figma.config.json',
    code: generateFigmaConfigJson(),
  }

  const mappings = generateAllCodeConnectMappings(spec, options)

  const instructions = `# Figma Code Connect Setup

## 1. Prerequisites
Ensure you have the Figma CLI installed and are authenticated:
\`\`\`bash
npm install -g @figma/code-connect
figma login
\`\`\`

## 2. Publish Mappings
Run the Code Connect publisher to bind your React components to the Figma document:
\`\`\`bash
npx figma connect publish --token <FIGMA_ACCESS_TOKEN>
\`\`\`
`

  return {
    config,
    mappings,
    instructions,
  }
}

