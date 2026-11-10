import { describe, it } from 'node:test'
import assert from 'node:assert'
import type { DesignSystemSpecification } from '@ds-os/design-core'
import {
  generateCssVariables,
  generateTailwindV4Theme,
  generateDtcgTokens,
  generateReactComponentSuite,
  generateMotionCss,
  generateDesignSystemDocs,
  generateDesignSystemBundle,
} from '@ds-os/code-generator'

const mockSpec: DesignSystemSpecification = {
  name: 'Test Design System',
  version: '1.2.0',
  description: 'Test design system for code generation validation',
  framework: 'react',
  platform: 'web',
  mode: ['light', 'dark'],
  foundations: {
    colors: {
      brand: {
        primary: {
          '50': '#eff6ff',
          '500': '#3b82f6',
          '600': '#2563eb',
          '900': '#1e3a8a',
        },
      },
      neutral: {
        '50': '#fafafa',
        '100': '#f4f4f5',
        '200': '#e4e4e7',
        '600': '#52525b',
        '900': '#18181b',
      },
    },
    typography: {
      fontFamilies: {
        primary: 'Inter, sans-serif',
        mono: 'Fira Code, monospace',
      },
      scale: {
        bodyMd: { fontSize: '16px', lineHeight: '24px', fontWeight: '400' },
      },
    },
    spacing: {
      base: 4,
      scale: {
        '1': '4px',
        '2': '8px',
        '4': '16px',
      },
      radius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
      },
    },
    grid: {
      breakpoints: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
      },
      desktop: { breakpoint: '1024px', columns: 12, gutter: '24px', margin: '32px' },
      tablet: { breakpoint: '768px', columns: 8, gutter: '20px', margin: '24px' },
      mobile: { breakpoint: '640px', columns: 4, gutter: '16px', margin: '16px' },
    },
  },
  themes: {
    light: {
      background: { default: '#ffffff', canvas: '#ffffff' },
      surface: { primary: '#ffffff', secondary: '#f4f4f5' },
      text: { primary: '#18181b', secondary: '#52525b' },
      border: { default: '#e4e4e7' },
      action: { primary: '#2563eb', primaryHover: '#1d4ed8', primaryForeground: '#ffffff' },
      status: { success: '#10b981', warning: '#f59e0b', danger: '#ef4444', info: '#3b82f6' },
      focus: { ring: '#2563eb' },
    },
    dark: {
      background: { default: '#18181b', canvas: '#09090b' },
      surface: { primary: '#18181b', secondary: '#27272a' },
      text: { primary: '#fafafa', secondary: '#a1a1aa' },
      border: { default: '#27272a' },
      action: { primary: '#3b82f6', primaryHover: '#60a5fa', primaryForeground: '#09090b' },
      status: { success: '#34d399', warning: '#fbbf24', danger: '#f87171', info: '#60a5fa' },
      focus: { ring: '#3b82f6' },
    },
  },
  components: [
    {
      name: 'Button',
      category: 'actions',
      variants: ['primary', 'secondary', 'outline'],
      sizes: ['sm', 'md', 'lg'],
      states: ['default', 'hover', 'focus', 'disabled'],
    },
    {
      name: 'Input',
      category: 'forms',
      variants: ['default'],
      sizes: ['sm', 'md', 'lg'],
      states: ['default', 'focus'],
    },
  ],
  motion: {
    durations: {
      instant: '50ms',
      fast: '150ms',
      normal: '250ms',
      slow: '400ms',
    },
    easings: {
      linear: 'linear',
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    },
    springs: {
      gentle: { stiffness: 120, damping: 20, mass: 1 },
      standard: { stiffness: 180, damping: 22, mass: 1 },
      snappy: { stiffness: 240, damping: 26, mass: 0.8 },
    },
  },
}

describe('code-generator (Phase 7)', () => {
  it('generates valid CSS custom properties with light and dark themes', () => {
    const css = generateCssVariables(mockSpec)
    assert.ok(css.includes(':root,'))
    assert.ok(css.includes('[data-theme="light"]'))
    assert.ok(css.includes('[data-theme="dark"]'))
    assert.ok(css.includes('--spacing-1: 4px;'))
    assert.ok(css.includes('--radius-md: 8px;'))
    assert.ok(css.includes('--action-primary: #2563eb;'))
    assert.ok(css.includes('--font-family-primary: Inter, sans-serif;'))
  })

  it('generates valid Tailwind v4 theme configuration', () => {
    const tw = generateTailwindV4Theme(mockSpec)
    assert.ok(tw.includes('@theme inline {'))
    assert.ok(tw.includes('--color-primary: var(--action-primary);'))
    assert.ok(tw.includes('--color-background: var(--background);'))
    assert.ok(tw.includes('--radius-md: var(--radius-md);'))
  })

  it('generates W3C DTCG tokens with $type and $value structures', () => {
    const dtcg = generateDtcgTokens(mockSpec)
    assert.ok(dtcg['spacing'])
    assert.ok(dtcg['color'])
    assert.ok(dtcg['typography'])

    const spacing = dtcg['spacing'] as Record<string, any>
    assert.strictEqual(spacing['1'].$type, 'dimension')
    assert.strictEqual(spacing['1'].$value, '4px')
  })

  it('generates production React components and export barrel', () => {
    const reactSuite = generateReactComponentSuite(mockSpec)
    assert.ok(reactSuite['Button.tsx'])
    assert.ok(reactSuite['Input.tsx'])
    assert.ok(reactSuite['index.ts'])

    const buttonCode = reactSuite['Button.tsx']!
    assert.ok(buttonCode.includes('export const Button'))
    assert.ok(buttonCode.includes('variant?: \'primary\' | \'secondary\' | \'outline\''))
    assert.ok(buttonCode.includes('size?: \'sm\' | \'md\' | \'lg\''))
    assert.ok(buttonCode.includes('data-component="button"'))

    const indexCode = reactSuite['index.ts']!
    assert.ok(indexCode.includes("export * from './Button';"))
    assert.ok(indexCode.includes("export * from './Input';"))
  })

  it('generates motion stylesheet with keyframes and reduced motion rules', () => {
    const motionCss = generateMotionCss(mockSpec)
    assert.ok(motionCss.includes('--motion-duration-fast: 150ms;'))
    assert.ok(motionCss.includes('@keyframes ds-fade-in'))
    assert.ok(motionCss.includes('@media (prefers-reduced-motion: reduce)'))
  })

  it('generates comprehensive markdown documentation', () => {
    const docs = generateDesignSystemDocs(mockSpec)
    assert.ok(docs.includes('# Test Design System — Design System Specification'))
    assert.ok(docs.includes('## 1. Principles & Visual Direction'))
    assert.ok(docs.includes('## 2. Foundations'))
    assert.ok(docs.includes('`Button`'))
  })

  it('bundles complete design system into downloadable ZIP archive', async () => {
    const bundle = await generateDesignSystemBundle(mockSpec)
    assert.ok(bundle.files)
    assert.ok(bundle.files['tokens/tokens.dtcg.json'])
    assert.ok(bundle.files['styles/variables.css'])
    assert.ok(bundle.files['styles/theme.css'])
    assert.ok(bundle.files['components/Button.tsx'])
    assert.ok(bundle.files['components/index.ts'])
    assert.ok(bundle.files['package.json'])
    assert.ok(bundle.files['README.md'])

    assert.ok(bundle.zipBuffer)
    assert.ok(bundle.zipBuffer.byteLength > 1000)

    // Verify standard ZIP magic header: PK\x03\x04
    assert.strictEqual(bundle.zipBuffer[0], 0x50) // 'P'
    assert.strictEqual(bundle.zipBuffer[1], 0x4b) // 'K'
    assert.strictEqual(bundle.zipBuffer[2], 0x03)
    assert.strictEqual(bundle.zipBuffer[3], 0x04)
  })

  it('strictly isolates specification-only components as contracts marked Pending Implementation', () => {
    const mixedSpec: DesignSystemSpecification = {
      ...mockSpec,
      components: [
        {
          name: 'Button',
          category: 'actions',
          variants: ['primary'],
          sizes: ['md'],
          states: ['default'],
          lifecycle: {
            specificationStatus: 'approved',
            reactStatus: 'production-ready',
            figmaStatus: 'published',
            documentationStatus: 'validated',
          },
        },
        {
          name: 'PromptInput',
          category: 'advanced',
          variants: ['default', 'compact'],
          sizes: ['md', 'lg'],
          states: ['default', 'focus'],
          lifecycle: {
            specificationStatus: 'approved',
            reactStatus: 'not-implemented',
            figmaStatus: 'ready',
            documentationStatus: 'generated',
          },
        },
      ],
    }

    const suite = generateReactComponentSuite(mixedSpec)
    assert.ok(suite['Button.tsx'], 'Production component must be generated')
    assert.strictEqual(suite['PromptInput.tsx'], undefined, 'Spec-only component must not generate dummy React component')
    assert.ok(suite['contracts/PromptInput.types.ts'], 'Spec-only component must generate contract types')

    const contractCode = suite['contracts/PromptInput.types.ts']!
    assert.ok(contractCode.includes('@status Pending Implementation'))
    assert.ok(contractCode.includes('export interface PromptInputProps'))

    const indexCode = suite['index.ts']!
    assert.ok(indexCode.includes("export * from './Button';"))
    assert.ok(indexCode.includes("export type * from './contracts/PromptInput.types';"))
  })
})
