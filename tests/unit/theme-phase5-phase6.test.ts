import { describe, it } from 'node:test'
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import { mapTokensToFigmaCollections } from '../../packages/figma-adapter/src/variable-mapper'
import { generateCssVariables } from '../../packages/code-generator/src/css-generator'

describe('Theme System Migration — Phase 5 (Preview Isolation) & Phase 6 (Figma Modes & Exports)', () => {
  const rootDir = process.cwd()

  describe('Phase 5: Specimen Preview Isolation ([data-preview-theme])', () => {
    it('defines [data-preview-theme="light"] in light.css and status.css', () => {
      const lightCss = fs.readFileSync(
        path.join(rootDir, 'packages/ui/src/styles/themes/light.css'),
        'utf-8'
      )
      const statusCss = fs.readFileSync(
        path.join(rootDir, 'packages/ui/src/styles/themes/status.css'),
        'utf-8'
      )

      assert.ok(
        lightCss.includes('[data-preview-theme="light"]'),
        'light.css must declare [data-preview-theme="light"]'
      )
      assert.ok(
        statusCss.includes('[data-preview-theme="light"]'),
        'status.css must declare [data-preview-theme="light"]'
      )
    })

    it('defines [data-preview-theme="dark"] in dark.css and status.css', () => {
      const darkCss = fs.readFileSync(
        path.join(rootDir, 'packages/ui/src/styles/themes/dark.css'),
        'utf-8'
      )
      const statusCss = fs.readFileSync(
        path.join(rootDir, 'packages/ui/src/styles/themes/status.css'),
        'utf-8'
      )

      assert.ok(
        darkCss.includes('[data-preview-theme="dark"]'),
        'dark.css must declare [data-preview-theme="dark"]'
      )
      assert.ok(
        statusCss.includes('[data-preview-theme="dark"]'),
        'status.css must declare [data-preview-theme="dark"]'
      )
    })

    it('declares .preview-viewport-isolated class in globals.css with isolation: isolate', () => {
      const globalsCss = fs.readFileSync(
        path.join(rootDir, 'apps/web/src/app/globals.css'),
        'utf-8'
      )

      assert.ok(
        globalsCss.includes('.preview-viewport-isolated'),
        'globals.css must contain .preview-viewport-isolated'
      )
      assert.ok(
        globalsCss.includes('isolation: isolate'),
        '.preview-viewport-isolated must apply CSS isolation: isolate'
      )
    })

    it('embeds data-preview-theme and preview-viewport-isolated in component-studio viewport', () => {
      const studioContent = fs.readFileSync(
        path.join(
          rootDir,
          'apps/web/src/app/(dashboard)/projects/[projectId]/components/component-studio.tsx'
        ),
        'utf-8'
      )

      assert.ok(
        studioContent.includes('data-preview-theme={previewTheme}'),
        'Component studio canvas must bind data-preview-theme'
      )
      assert.ok(
        studioContent.includes('preview-viewport-isolated'),
        'Component studio canvas must have preview-viewport-isolated class'
      )
    })

    it('embeds data-preview-theme and preview-viewport-isolated in documentation-studio viewport', () => {
      const docStudio = fs.readFileSync(
        path.join(
          rootDir,
          'apps/web/src/app/(dashboard)/projects/[projectId]/documentation/documentation-studio.tsx'
        ),
        'utf-8'
      )

      assert.ok(
        docStudio.includes('data-preview-theme={previewTheme}'),
        'Documentation studio canvas must bind data-preview-theme'
      )
      assert.ok(
        docStudio.includes('preview-viewport-isolated'),
        'Documentation studio canvas must have preview-viewport-isolated class'
      )
    })

    it('embeds data-preview-theme and preview-viewport-isolated in motion-studio viewport', () => {
      const motionStudio = fs.readFileSync(
        path.join(
          rootDir,
          'apps/web/src/app/(dashboard)/projects/[projectId]/motion/motion-studio.tsx'
        ),
        'utf-8'
      )

      assert.ok(
        motionStudio.includes('data-preview-theme={previewTheme}'),
        'Motion studio canvas must bind data-preview-theme'
      )
      assert.ok(
        motionStudio.includes('preview-viewport-isolated'),
        'Motion studio canvas must have preview-viewport-isolated class'
      )
    })

    it('embeds data-preview-theme and preview-viewport-isolated in themes side-by-side cards', () => {
      const themesPage = fs.readFileSync(
        path.join(
          rootDir,
          'apps/web/src/app/(dashboard)/projects/[projectId]/themes/page.tsx'
        ),
        'utf-8'
      )

      assert.ok(
        themesPage.includes('data-preview-theme="light"'),
        'Themes page light card must have data-preview-theme="light"'
      )
      assert.ok(
        themesPage.includes('data-preview-theme="dark"'),
        'Themes page dark card must have data-preview-theme="dark"'
      )
      assert.ok(
        themesPage.includes('preview-viewport-isolated'),
        'Themes page cards must include preview-viewport-isolated class'
      )
    })

    it('ensures variant and size buttons in component studio have constant border to prevent layout shift', () => {
      const studioContent = fs.readFileSync(
        path.join(
          rootDir,
          'apps/web/src/app/(dashboard)/projects/[projectId]/components/component-studio.tsx'
        ),
        'utf-8'
      )

      // Variant buttons
      assert.ok(
        studioContent.includes('shrink-0 select-none rounded px-2.5 py-1 text-xs font-medium capitalize border'),
        'Component studio variant buttons must have constant border and shrink-0 select-none'
      )
      // Size buttons
      assert.ok(
        studioContent.includes('shrink-0 select-none rounded px-2 py-0.5 text-xs font-mono font-medium border'),
        'Component studio size buttons must have constant border and shrink-0 select-none'
      )
    })
  })

  describe('Phase 6: Multi-Mode Token Collections & Dual-Theme Code Generation', () => {
    it('maps semantic color tokens to Figma variable collections with Light and Dark modes', () => {
      const sampleSpec: any = {
        name: 'DualModeDS',
        version: '1.0.0',
        foundations: {
          colors: {
            brand: {
              primary: { '500': '#6366F1' },
            },
          },
          typography: {
            fontFamily: { sans: 'Inter' },
            fontSize: { md: '16px' },
          },
          spacing: {
            scale: { md: '16px' },
          },
          radii: {
            md: '8px',
          },
        },
        themes: {
          light: {
            background: { default: '#FFFFFF' },
            surface: { primary: '#F8FAFC' },
            text: { primary: '#0F172A' },
            border: { default: '#E2E8F0' },
            action: { primary: '#6366F1', primaryHover: '#4F46E5' },
          },
          dark: {
            background: { default: '#0B0F19' },
            surface: { primary: '#111827' },
            text: { primary: '#F8FAFC' },
            border: { default: '#1F2937' },
            action: { primary: '#818CF8', primaryHover: '#6366F1' },
          },
        },
      }

      const collections = mapTokensToFigmaCollections(sampleSpec)
      const semanticCol = collections.find((c) => c.name === 'Semantic Colors')

      assert.ok(semanticCol, 'Must create Semantic Colors variable collection')
      assert.deepStrictEqual(
        semanticCol.modes,
        ['Light', 'Dark'],
        'Semantic Colors collection must define Light and Dark modes'
      )

      const bgVar = semanticCol.variables.find((v) => v.name === 'background/default')
      assert.ok(bgVar, 'Must export background/default variable')
      assert.ok(bgVar.valuesByMode?.Light, 'Must have Light mode value')
      assert.ok(bgVar.valuesByMode?.Dark, 'Must have Dark mode value')
    })

    it('generates dual-theme CSS with data-preview-theme support for portable specimen rendering', () => {
      const sampleSpec: any = {
        name: 'DualModeDS',
        version: '1.0.0',
        foundations: {
          colors: { brand: { primary: { '500': '#2563EB' } } },
          typography: { fontFamily: { sans: 'Inter' }, fontSize: { md: '16px' } },
          spacing: { scale: { md: '16px' } },
          radii: { md: '8px' },
        },
        themes: {
          light: {
            background: { default: '#FFFFFF' },
            surface: { primary: '#F8FAFC', secondary: '#F1F5F9' },
            text: { primary: '#0F172A', secondary: '#475569' },
            border: { default: '#E2E8F0' },
            action: { primary: '#2563EB', primaryHover: '#1D4ED8' },
          },
          dark: {
            background: { default: '#0B0F19' },
            surface: { primary: '#111827', secondary: '#1F2937' },
            text: { primary: '#F8FAFC', secondary: '#94A3B8' },
            border: { default: '#1F2937' },
            action: { primary: '#3B82F6', primaryHover: '#2563EB' },
          },
        },
      }

      const css = generateCssVariables(sampleSpec)

      assert.ok(css.includes(':root'), 'CSS must include :root')
      assert.ok(
        css.includes('[data-theme="dark"], [data-preview-theme="dark"]'),
        'CSS dark theme selector must include [data-preview-theme="dark"] for preview portability'
      )
      assert.ok(css.includes('--action-primary: #2563EB;'), 'Light action-primary must be defined')
      assert.ok(css.includes('--action-primary: #3B82F6;'), 'Dark action-primary must be defined')
    })
  })
})
