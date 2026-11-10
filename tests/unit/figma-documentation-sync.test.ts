import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  generateDocumentationPageFrames,
  generateFigmaComponentRegistry,
  generateFullFigmaPublishManifest,
  CANONICAL_FIGMA_PAGES,
  buildFigmaDeepLink,
} from '@ds-os/figma-adapter'
import { createCanonicalDesignSystemSpec, CANONICAL_COMPONENTS } from '@ds-os/design-core'

describe('Phase 5 — Figma Native Publishing & Synchronization Bridge', () => {
  const spec = createCanonicalDesignSystemSpec({
    name: 'Aurora Design System',
    description: 'Autonomous multi-modal cloud infrastructure console.',
    primaryBrandColor: '#06b6d4',
  })

  it('enforces standardized 11-page canonical Figma hierarchy', () => {
    assert.strictEqual(CANONICAL_FIGMA_PAGES.length, 11)
    const page11 = CANONICAL_FIGMA_PAGES.find((p) => p.pageNumber === '11')
    assert.ok(page11, 'Page 11 must exist in hierarchy')
    assert.strictEqual(page11.name, '11 — Documentation')
  })

  it('generates native Auto Layout documentation specimen frames for Page 11', () => {
    const specimens = generateDocumentationPageFrames(spec, CANONICAL_COMPONENTS)
    assert.ok(Array.isArray(specimens))
    assert.ok(specimens.length >= 3, 'Must generate at least 3 distinct documentation specimens')

    const overviewSpecimen = specimens.find((s) => s.category === 'overview')
    assert.ok(overviewSpecimen, 'Overview specimen must exist')
    assert.strictEqual(overviewSpecimen.nodeSpec.layoutMode, 'VERTICAL')
    assert.strictEqual(overviewSpecimen.nodeSpec.paddingTop, 48)

    const foundationsSpecimen = specimens.find((s) => s.category === 'foundations')
    assert.ok(foundationsSpecimen, 'Foundations specimen must exist')

    const anatomySpecimen = specimens.find((s) => s.category === 'component_anatomy')
    assert.ok(anatomySpecimen, 'Anatomy specimen must exist')
    assert.ok(anatomySpecimen.nodeSpec.children.length >= 3)
  })

  it('generates deterministic Figma deep links and Code Connect mappings for all components', () => {
    const fileKey = 'figma_file_test_key_123'
    const registry = generateFigmaComponentRegistry(spec, CANONICAL_COMPONENTS, fileKey)

    assert.ok(registry['Button'], 'Button must be in registry')
    const buttonData = registry['Button']
    assert.strictEqual(buttonData.componentName, 'Button')
    assert.strictEqual(buttonData.stableId, 'component.button')
    assert.ok(buttonData.nodeId.startsWith('node_'))
    assert.ok(buttonData.deepLink.includes(fileKey))
    assert.ok(decodeURIComponent(buttonData.deepLink).includes(buttonData.nodeId))
    assert.strictEqual(buttonData.codeConnectFile, 'src/components/ui/button.figma.tsx')
    assert.ok(buttonData.codeConnectSnippet.includes("figma.connect(Button"))
    assert.strictEqual(buttonData.autoLayoutVerified, true)
  })

  it('bundles complete 11-page manifest including documentation frames & component registry', () => {
    const manifest = generateFullFigmaPublishManifest(spec, CANONICAL_COMPONENTS)

    assert.strictEqual(manifest.designSystemName, 'Aurora Design System')
    assert.strictEqual(manifest.pages.length, 11)
    assert.ok(manifest.totalComponents >= 20)
    assert.ok(manifest.totalVariants >= 50)
    assert.ok(Array.isArray(manifest.documentationFrames))
    assert.ok(manifest.documentationFrames.length >= 3)
    assert.ok(manifest.componentRegistry['Button'])
    assert.ok(manifest.componentRegistry['Input'])
  })

  it('buildFigmaDeepLink handles special characters safely', () => {
    const link = buildFigmaDeepLink('my-file-key', '123:456')
    assert.strictEqual(link, 'https://www.figma.com/design/my-file-key?node-id=123%3A456')
  })
})
