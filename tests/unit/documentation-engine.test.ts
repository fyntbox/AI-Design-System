import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  generateMasterDocs,
  generateDesignDocs,
  generateDeveloperDocs,
  generateAgentDocs,
  generateDetailedComponentDoc,
  generateComponentAnatomySvg,
  generateComponentAnatomyAscii,
  exportDocumentationBundle,
  generateOverviewSection,
  generateFoundationsSection,
  generateThemesSection,
  generateLayoutSection,
  generateComponentLibrarySection,
  generateComponentSpecificationsSection,
  generateInteractionGuidelinesSection,
  generateMotionGuidelinesSection,
  generateUsageGuidelinesSection,
  generateDeveloperReferenceSection,
  generateFigmaIntegrationSection,
  generateMcpIntegrationSection,
} from '@dso/documentation-engine'
import {
  getStableComponentId,
  getStableTokenId,
  normalizeComponentPadding,
  computeSpecificationHash,
} from '@dso/design-system-core'
import type { DesignSystemSpecification, ComponentSpecification } from '@dso/schemas'

const sampleSpec: DesignSystemSpecification = {
  name: 'Aurora Design System',
  version: '1.0.0',
  description: 'A cloud analytics design system built for data density and WCAG compliance.',
  framework: 'React 19 + Tailwind CSS v4',
  platform: 'web',
  foundations: {
    colors: {
      neutral: {
        '50': '#f8fafc',
        '100': '#f1f5f9',
        '200': '#e2e8f0',
        '300': '#cbd5e1',
        '400': '#94a3b8',
        '500': '#64748b',
        '600': '#475569',
        '700': '#334155',
        '800': '#1e293b',
        '900': '#0f172a',
      },
      brand: {
        primary: {
          '50': '#eff6ff',
          '100': '#dbeafe',
          '200': '#bfdbfe',
          '300': '#93c5fd',
          '400': '#60a5fa',
          '500': '#3b82f6',
          '600': '#2563eb',
          '700': '#1d4ed8',
          '800': '#1e40af',
          '900': '#1e3a8a',
        },
      },
    },
    typography: {
      fontFamilies: {
        primary: 'Inter',
        mono: 'JetBrains Mono',
      },
      fontSizes: {
        sm: '12px',
        md: '14px',
        lg: '16px',
        xl: '20px',
      },
    },
    spacing: {
      base: 4,
      scale: {
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '6': '24px',
        '8': '32px',
      },
    },
  },
  themes: {
    light: {
      surface: { primary: '#ffffff', secondary: '#f8fafc' },
      text: { primary: '#0f172a', secondary: '#475569' },
      border: { default: '#e2e8f0' },
      action: { primary: '#2563eb', primaryForeground: '#ffffff' },
    },
    dark: {
      surface: { primary: '#0f172a', secondary: '#1e293b' },
      text: { primary: '#f8fafc', secondary: '#94a3b8' },
      border: { default: '#334155' },
      action: { primary: '#38bdf8', primaryForeground: '#0f172a' },
    },
  },
  motion: {
    durations: { fast: '150ms', normal: '250ms' },
    easings: { easeOut: 'cubic-bezier(0, 0, 0.2, 1)' },
  },
  components: [
    {
      name: 'Button',
      category: 'actions',
      description: 'Interactive button control triggering workflows.',
      variants: ['primary', 'secondary', 'outline'],
      sizes: ['sm', 'md', 'lg'],
      states: ['default', 'hover', 'focus', 'pressed', 'disabled', 'loading'],
      anatomy: {
        container: 'Inline-flex rounded bounding box',
        leadingIcon: 'Optional 16px contextual icon',
        label: 'Medium font text label',
      },
      dimensions: {
        sm: { height: '32px', padding: { top: 6, right: 12, bottom: 6, left: 12 }, iconGap: '6px' },
        md: { height: '40px', padding: { top: 10, right: 16, bottom: 10, left: 16 }, iconGap: '8px' },
        lg: { height: '48px', padding: { top: 12, right: 20, bottom: 12, left: 20 }, iconGap: '10px' },
      },
      icon: { size: 16, gap: 8, leading: true },
      tokens: {
        background: 'color/action/primary',
        foreground: 'color/action/primaryForeground',
        hover: 'color/action/primaryHover',
        border: 'color/border/default',
      },
      accessibility: {
        role: 'button',
        keyboardInteractions: ['Space or Enter activates button', 'Tab moves focus'],
        minimumTargetSize: 44,
      },
      codeOutput: {
        react: 'export function Button() { return <button>Click me</button>; }',
      },
    },
    {
      name: 'TextInput',
      category: 'forms',
      description: 'Single-line text input field.',
      variants: ['default', 'filled'],
      sizes: ['sm', 'md'],
      states: ['default', 'hover', 'focus', 'disabled'],
      dimensions: {
        sm: { height: '32px', paddingX: '10px', paddingY: '6px' },
        md: { height: '40px', paddingX: '14px', paddingY: '10px' },
      },
      tokens: {
        background: 'color/surface/primary',
        border: 'color/border/default',
      },
      accessibility: {
        role: 'textbox',
        minimumTargetSize: 44,
      },
    },
  ],
}

describe('Documentation Engine (Phase 1 & Phase 2)', () => {
  describe('Phase 1: Canonical Data Model & Schema Calibration', () => {
    it('generates predictable stable identifiers for components and tokens', () => {
      assert.strictEqual(getStableComponentId('Button'), 'component.button')
      assert.strictEqual(getStableComponentId('SearchInput'), 'component.search-input')
      assert.strictEqual(getStableTokenId('primitive', 'color/primary/600'), 'primitive.color.primary.600')
      assert.strictEqual(getStableTokenId('semantic', 'color/surface/canvas', 'dark'), 'semantic.dark.color.surface.canvas')
    })

    it('normalizes 4-directional padding preserving asymmetric logical values', () => {
      const explicitPad = normalizeComponentPadding({
        padding: { top: 10, right: 16, bottom: 12, left: 14 },
      })
      assert.deepStrictEqual(explicitPad, { top: 10, right: 16, bottom: 12, left: 14 })

      const derivedPad = normalizeComponentPadding({
        paddingX: '16px',
        paddingY: '8px',
      })
      assert.deepStrictEqual(derivedPad, { top: 8, right: 16, bottom: 8, left: 16 })
    })

    it('computes deterministic specification hash independent of object key ordering', () => {
      const hash1 = computeSpecificationHash({ a: 1, b: 2, c: { d: 3, e: 4 } })
      const hash2 = computeSpecificationHash({ c: { e: 4, d: 3 }, b: 2, a: 1 })
      assert.strictEqual(hash1, hash2)
      assert.strictEqual(hash1.length, 16)
    })
  })

  describe('Phase 2: Multi-Audience Documentation Engine', () => {
    it('generates deterministic SVG anatomy diagram with dimension callouts', () => {
      const btn = sampleSpec.components[0]
      const svg = generateComponentAnatomySvg(btn, 'md')
      assert.ok(svg.includes('<svg'))
      assert.ok(svg.includes('Total Width:'))
      assert.ok(svg.includes('10px Top'))
      assert.ok(svg.includes('16px R'))
      assert.ok(svg.includes('10px Bottom'))
      assert.ok(svg.includes('16px L'))
      assert.ok(svg.includes('8px gap'))
      assert.ok(svg.includes('Button Label'))
    })

    it('generates clean ASCII anatomy diagram with 4-way padding text', () => {
      const btn = sampleSpec.components[0]
      const ascii = generateComponentAnatomyAscii(btn, 'md')
      assert.ok(ascii.includes('Top Padding: 10px'))
      assert.ok(ascii.includes('Bottom Padding: 10px'))
      assert.ok(ascii.includes('Left: 16px'))
      assert.ok(ascii.includes('Right: 16px'))
      assert.ok(ascii.includes('8px gap'))
    })

    it('generates the authoritative 19-item deep component specification document', () => {
      const btn = sampleSpec.components[0]
      const doc = generateDetailedComponentDoc(btn, sampleSpec)

      // 1. Header & ID
      assert.ok(doc.includes('# Button'))
      assert.ok(doc.includes('**Stable Identifier:** `component.button`'))
      // 2. Overview
      assert.ok(doc.includes('## 1. Overview & Purpose'))
      // 3. Anatomy
      assert.ok(doc.includes('## 2. Component Anatomy'))
      // 4. Variants
      assert.ok(doc.includes('## 3. Supported Variants'))
      assert.ok(doc.includes('`primary`'))
      // 5. Sizes
      assert.ok(doc.includes('## 4. Component Sizes'))
      // 6. Dimensions & constraints
      assert.ok(doc.includes('## 5. Dimensions and Constraints'))
      assert.ok(doc.includes('44px min (WCAG 2.5.5)'))
      // 7. Spacing (4-way padding)
      assert.ok(doc.includes('## 6. Spacing & 4-Directional Padding'))
      assert.ok(doc.includes('10px | 16px | 10px | 16px'))
      // 8. Icon specifications
      assert.ok(doc.includes('## 7. Icon Dimensions & Separation'))
      assert.ok(doc.includes('`8px` strict separation'))
      // 9. Typography
      assert.ok(doc.includes('## 8. Typography Specifications'))
      // 10. Semantic Color Bindings
      assert.ok(doc.includes('## 9. Semantic Color Bindings'))
      assert.ok(doc.includes('color/action/primary'))
      // 11. Border & Radius
      assert.ok(doc.includes('## 10. Border & Corner Radius'))
      // 12. States
      assert.ok(doc.includes('## 11. Interactive States'))
      assert.ok(doc.includes('`hover`'))
      assert.ok(doc.includes('`focus`'))
      assert.ok(doc.includes('`disabled`'))
      // 13. Accessibility
      assert.ok(doc.includes('## 12. Accessibility (WCAG 2.2 AA / AAA)'))
      // 14. Responsive
      assert.ok(doc.includes('## 13. Responsive Behavior'))
      // 15. Usage Guidelines
      assert.ok(doc.includes('## 14. Usage Guidelines'))
      // 16. Implementation
      assert.ok(doc.includes('## 15. Implementation Example (React 19 + TypeScript)'))
      // 17. Related Components
      assert.ok(doc.includes('## 16. Related Components'))
      // 18. Figma Reference
      assert.ok(doc.includes('## 17. Figma Publishing & Code Connect'))
      assert.ok(doc.includes('button.figma.tsx'))
      // 19. Version & Hash
      assert.ok(doc.includes('## 18. Versioning & Canonical Integrity'))
    })

    it('generates all 12 master sections individually', () => {
      assert.ok(generateOverviewSection(sampleSpec).includes('01. Overview'))
      assert.ok(generateFoundationsSection(sampleSpec).includes('02. Foundations'))
      assert.ok(generateThemesSection(sampleSpec).includes('03. Dual Theme Architecture'))
      assert.ok(generateLayoutSection(sampleSpec).includes('04. Layout System & Responsive Grid'))
      assert.ok(generateComponentLibrarySection(sampleSpec).includes('05. Component Library Overview'))
      assert.ok(generateComponentSpecificationsSection(sampleSpec).includes('06. Component Specifications'))
      assert.ok(generateInteractionGuidelinesSection(sampleSpec).includes('07. Interaction Guidelines'))
      assert.ok(generateMotionGuidelinesSection(sampleSpec).includes('08. Motion & Micro-Interaction Guidelines'))
      assert.ok(generateUsageGuidelinesSection(sampleSpec).includes('09. Usage Guidelines & Composition Rules'))
      assert.ok(generateDeveloperReferenceSection(sampleSpec).includes('10. Developer Reference & Implementation Guide'))
      assert.ok(generateFigmaIntegrationSection(sampleSpec).includes('11. Figma Integration & Synchronized Publishing'))
      assert.ok(generateMcpIntegrationSection(sampleSpec).includes('12. Model Context Protocol (MCP) Integration'))
    })

    it('generates 3 dedicated audience documents + Master specification', () => {
      const master = generateMasterDocs(sampleSpec)
      assert.ok(master.includes('01. Overview'))
      assert.ok(master.includes('12. Model Context Protocol'))

      const design = generateDesignDocs(sampleSpec)
      assert.ok(design.includes('Design Guide & Visual Principles'))
      assert.ok(design.includes('Figma Integration'))

      const dev = generateDeveloperDocs(sampleSpec)
      assert.ok(dev.includes('Developer Reference & Architecture Guide'))
      assert.ok(dev.includes('npm install @ds-os/aurora-design-system'))

      const agent = generateAgentDocs(sampleSpec)
      assert.ok(agent.includes('AGENTS.md — Design System Context & Compliance Instructions'))
      assert.ok(agent.includes('Prime Directives for Coding Agents'))
      assert.ok(agent.includes('Never Hardcode Hex Colors'))
    })

    it('exports complete portable documentation ZIP bundle with diagrams and metadata', async () => {
      const bundle = await exportDocumentationBundle(sampleSpec)
      assert.ok(bundle.files)

      // Verified files in bundle
      assert.ok(bundle.files['docs/STYLE_GUIDE.md'])
      assert.ok(bundle.files['docs/DESIGN-SYSTEM.md'])
      assert.ok(bundle.files['docs/DESIGN-DOCS.md'])
      assert.ok(bundle.files['docs/DEVELOPER-GUIDE.md'])
      assert.ok(bundle.files['docs/AGENTS.md'])
      assert.ok(bundle.files['docs/sections/01-overview.md'])
      assert.ok(bundle.files['docs/sections/02-foundations.md'])
      assert.ok(bundle.files['docs/components/actions/button.md'])
      assert.ok(bundle.files['docs/diagrams/button-anatomy.svg'])
      assert.ok(bundle.files['metadata/manifest.json'])

      // Verify ZIP buffer binary structure
      assert.ok(bundle.zipBuffer)
      assert.ok(bundle.zipBuffer.byteLength > 2000)
      assert.strictEqual(bundle.zipBuffer[0], 0x50) // 'P'
      assert.strictEqual(bundle.zipBuffer[1], 0x4b) // 'K'
      assert.strictEqual(bundle.zipBuffer[2], 0x03)
      assert.strictEqual(bundle.zipBuffer[3], 0x04)
    })
  })
})

