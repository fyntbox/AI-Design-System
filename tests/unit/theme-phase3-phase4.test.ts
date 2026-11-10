import { describe, it } from 'node:test'
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'

describe('Theme System Migration — Phase 3 (UI Primitives) & Phase 4 (Application Views)', () => {
  const rootDir = process.cwd()

  describe('Phase 3: Component Semantic Migration (packages/ui)', () => {
    it('migrates AlertBanner to use semantic status custom properties', () => {
      const filePath = path.join(rootDir, 'packages/ui/src/alert-banner.tsx')
      const content = fs.readFileSync(filePath, 'utf-8')

      assert.ok(
        content.includes('var(--status-info-border)') &&
        content.includes('var(--status-info-bg)') &&
        content.includes('var(--status-info-fg)'),
        'AlertBanner info variant must use semantic status-info tokens'
      )
      assert.ok(
        content.includes('var(--status-success-bg)') &&
        content.includes('var(--status-success-fg)'),
        'AlertBanner success variant must use semantic status-success tokens'
      )
      assert.ok(
        content.includes('var(--status-warning-bg)') &&
        content.includes('var(--status-warning-fg)'),
        'AlertBanner warning variant must use semantic status-warning tokens'
      )
      assert.ok(
        content.includes('var(--status-error-bg)') &&
        content.includes('var(--status-error-fg)'),
        'AlertBanner error variant must use semantic status-error tokens'
      )
      assert.ok(
        !content.includes('bg-blue-50/70') && !content.includes('bg-emerald-50/70'),
        'AlertBanner must not have legacy hardcoded Tailwind pastel background classes'
      )
    })

    it('migrates Badge to use semantic action-primary and status tokens', () => {
      const filePath = path.join(rootDir, 'packages/ui/src/badge.tsx')
      const content = fs.readFileSync(filePath, 'utf-8')

      assert.ok(
        content.includes('var(--action-primary)') &&
        content.includes('var(--action-primary-foreground)'),
        'Badge primary variant must use --action-primary and --action-primary-foreground'
      )
      assert.ok(
        content.includes('var(--status-success-bg)') &&
        content.includes('var(--status-warning-bg)') &&
        content.includes('var(--status-error-bg)'),
        'Badge functional variants must use status custom properties'
      )
      assert.ok(
        !content.includes('bg-[#121212]') && !content.includes('bg-emerald-50'),
        'Badge must not contain hardcoded #121212 or raw Tailwind color scales'
      )
    })

    it('migrates Tooltip to use semantic tooltip custom properties', () => {
      const filePath = path.join(rootDir, 'packages/ui/src/tooltip.tsx')
      const content = fs.readFileSync(filePath, 'utf-8')

      assert.ok(
        content.includes('var(--tooltip-bg)') &&
        content.includes('var(--tooltip-text)') &&
        content.includes('var(--tooltip-border)'),
        'Tooltip must use --tooltip-bg, --tooltip-text, and --tooltip-border'
      )
      assert.ok(
        !content.includes('bg-[#121212]') && !content.includes('dark:bg-neutral-100'),
        'Tooltip must not use hardcoded #121212 or static dark:bg classes'
      )
    })

    it('migrates ConfirmationDialog to use modal and overlay semantic tokens', () => {
      const filePath = path.join(rootDir, 'packages/ui/src/confirmation-dialog.tsx')
      const content = fs.readFileSync(filePath, 'utf-8')

      assert.ok(
        content.includes('var(--bg-overlay)'),
        'ConfirmationDialog overlay must use --bg-overlay'
      )
      assert.ok(
        content.includes('var(--bg-modal)'),
        'ConfirmationDialog modal surface must use --bg-modal'
      )
      assert.ok(
        content.includes('var(--status-error-bg)') &&
        content.includes('var(--status-error-fg)'),
        'ConfirmationDialog destructive icon must use semantic status-error tokens'
      )
    })

    it('migrates Button primary variant to use button tokens with inverted contrast', () => {
      const filePath = path.join(rootDir, 'packages/ui/src/button.tsx')
      const content = fs.readFileSync(filePath, 'utf-8')

      assert.ok(
        content.includes('var(--button-primary-bg)') &&
        content.includes('var(--button-primary-text)'),
        'Button primary variant must use --button-primary-bg and --button-primary-text'
      )
      assert.ok(
        !content.includes('bg-[#121212]'),
        'Button must not use hardcoded #121212'
      )
    })
  })

  describe('Phase 4: Application Views & Studios Migration (apps/web)', () => {
    it('enforces 60px top gap between topbar header and page heading in dashboard layout', () => {
      const layoutPath = path.join(rootDir, 'apps/web/src/app/(dashboard)/layout.tsx')
      const content = fs.readFileSync(layoutPath, 'utf-8')

      assert.ok(
        content.includes('pt-[60px]'),
        'Dashboard layout <main> container must enforce pt-[60px] top gap'
      )
    })

    it('enforces uniform heading typography across all design system studio modules', () => {
      const studioFiles = [
        'apps/web/src/app/(dashboard)/projects/[projectId]/page.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/foundations/page.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/components/component-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/themes/page.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/code/code-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/documentation/documentation-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/integrations/figma/figma-sync-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/integrations/mcp/mcp-server-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/motion/motion-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/versions/version-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/settings/settings-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/validation/validation-report.tsx',
      ]

      for (const relPath of studioFiles) {
        const fullPath = path.join(rootDir, relPath)
        const content = fs.readFileSync(fullPath, 'utf-8')
        assert.ok(
          content.includes('text-2xl font-bold tracking-tight text-[var(--text-primary)]'),
          `Studio module at ${relPath} must use standard text-2xl font-bold tracking-tight text-[var(--text-primary)]`
        )
      }
    })

    it('ensures pill tabs in all studios use action-primary-foreground to avoid white-on-white text in dark mode', () => {
      const studiosWithPills = [
        'apps/web/src/app/(dashboard)/projects/[projectId]/code/code-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/components/component-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/integrations/figma/figma-sync-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/integrations/mcp/mcp-server-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/versions/version-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/settings/settings-studio.tsx',
        'apps/web/src/app/(dashboard)/projects/[projectId]/documentation/documentation-studio.tsx',
      ]

      for (const relPath of studiosWithPills) {
        const fullPath = path.join(rootDir, relPath)
        const content = fs.readFileSync(fullPath, 'utf-8')
        assert.ok(
          content.includes('text-[var(--action-primary-foreground)]'),
          `Pill tabs in ${relPath} must bind active text to var(--action-primary-foreground)`
        )
      }
    })

    it('verifies projects grid features soft delete and clean header without item count badge', () => {
      const pagePath = path.join(rootDir, 'apps/web/src/app/(dashboard)/projects/page.tsx')
      const gridPath = path.join(rootDir, 'apps/web/src/app/(dashboard)/projects/projects-grid.tsx')
      const pageContent = fs.readFileSync(pagePath, 'utf-8')
      const gridContent = fs.readFileSync(gridPath, 'utf-8')

      // Heading should be "Design Systems" without hardcoded count
      assert.ok(
        pageContent.includes('<h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">\n            Design Systems\n          </h1>') ||
        pageContent.includes('Design Systems</h1>') ||
        !pageContent.includes('Design Systems ('),
        'Project list page heading must not display count in parenthesis'
      )

      // Soft delete confirmation dialog must be present
      assert.ok(
        gridContent.includes('ConfirmationDialog') &&
        gridContent.includes('handleDeleteClick') &&
        gridContent.includes('handleConfirmDelete'),
        'Projects grid must provide interactive soft delete confirmation'
      )
    })

    it('verifies traceable design decisions prevent click outline/border flashes', () => {
      const previewPath = path.join(rootDir, 'apps/web/src/app/(dashboard)/projects/new/intent-preview.tsx')
      const content = fs.readFileSync(previewPath, 'utf-8')

      assert.ok(
        content.includes('focus:outline-none focus:border-[var(--border-default)] active:border-[var(--border-default)]'),
        'Decision cards must neutralize focus and active borders on mouse clicks'
      )
    })
  })
})

