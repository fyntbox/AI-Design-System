import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  generateFigmaConfigJson,
  generateCodeConnectMapping,
  generateAllCodeConnectMappings,
  generateCodeConnectPackage,
} from '../../packages/code-generator/src/code-connect-generator'
import { CANONICAL_COMPONENTS } from '../../packages/design-core/src/utilities/canonical-components'
import type { DesignSystemSpecification } from '../../packages/design-core/src'

describe('Figma Code Connect Integration (Phase 7)', () => {
  it('generates valid figma.config.json with codeConnect include pattern', () => {
    const rawJson = generateFigmaConfigJson()
    const parsed = JSON.parse(rawJson)
    assert.ok(parsed.codeConnect, 'Must have codeConnect key')
    assert.ok(Array.isArray(parsed.codeConnect.include), 'Must have include array')
    assert.strictEqual(parsed.codeConnect.include[0], 'src/components/ui/**/*.figma.tsx')
  })

  it('generates .figma.tsx mapping linking Button to React component code', () => {
    const buttonSpec = CANONICAL_COMPONENTS.find((c) => c.name === 'Button')!
    assert.ok(buttonSpec, 'Button specification must exist')

    const file = generateCodeConnectMapping(buttonSpec, {
      fileKey: 'xyz123',
      fileName: 'DS-OS-Library',
      componentNodeId: '1:42',
    })

    assert.strictEqual(file.fileName, 'button.figma.tsx')
    assert.strictEqual(file.componentName, 'Button')
    assert.ok(file.code.includes("import figma from '@figma/code-connect'"))
    assert.ok(file.code.includes("import { Button } from './button'"))
    assert.ok(file.code.includes('https://www.figma.com/design/xyz123/DS-OS-Library?node-id=1:42'))
    assert.ok(file.code.includes("variant: figma.enum('Variant', {"))
    assert.ok(file.code.includes("size: figma.enum('Size', {"))
    assert.ok(file.code.includes("disabled: figma.enum('State', {"))
    assert.ok(file.code.includes('<Button variant={props.variant} size={props.size} disabled={props.disabled}>'))
  })

  it('generates complete Code Connect package for all components in spec', () => {
    const dummySpec: DesignSystemSpecification = {
      name: 'Test System',
      version: '1.0.0',
      description: 'Test DS',
      framework: 'react',
      platform: 'web',
      foundations: {} as any,
      themes: { light: {} as any },
      components: CANONICAL_COMPONENTS.slice(0, 5),
    }

    const pkg = generateCodeConnectPackage(dummySpec, { fileKey: 'file-abc' })
    assert.strictEqual(pkg.config.fileName, 'figma.config.json')
    assert.strictEqual(pkg.mappings.length, 5)
    assert.ok(pkg.instructions.includes('npx figma connect publish'))

    const buttonMapping = pkg.mappings.find((m) => m.componentName === 'Button')
    assert.ok(buttonMapping)
    assert.ok(buttonMapping.code.includes('file-abc'))
  })
})

