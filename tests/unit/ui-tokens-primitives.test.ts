import { describe, it } from 'node:test'
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import { buttonVariants } from '../../packages/ui/src/button'
import * as UiExports from '../../packages/ui/src/index'

describe('UI Token Calibration & Style Rules (Phase 1)', () => {
  const globalsCssPath = path.resolve(
    __dirname,
    '../../apps/web/src/app/globals.css'
  )
  const cssContent = fs.readFileSync(globalsCssPath, 'utf8')

  it('standardizes radius tokens with minimum 6px for interactive controls (PRD §2.3)', () => {
    assert.match(
      cssContent,
      /--radius-xs:\s*4px;/,
      '--radius-xs should be 4px for badges/small tags'
    )
    assert.match(
      cssContent,
      /--radius-sm:\s*6px;/,
      '--radius-sm should be 6px for buttons/inputs'
    )
    assert.match(
      cssContent,
      /--radius-md:\s*8px;/,
      '--radius-md should be 8px for cards/dropdowns'
    )
    assert.match(
      cssContent,
      /--radius-lg:\s*10px;/,
      '--radius-lg should be 10px for dialogs/modals'
    )
    assert.match(
      cssContent,
      /--radius-xl:\s*12px;/,
      '--radius-xl should be 12px for outer sheet containers'
    )

    // Verify interactive elements have min 6px radius
    assert.match(
      cssContent,
      /button,\s*input,\s*select,\s*textarea,\s*kbd\s*{\s*border-radius:\s*var\(--radius-sm\);/,
      'Interactive elements must have border-radius set to var(--radius-sm) (6px)'
    )
  })

  it('enforces Inter font family and clamps bold weights to max 600 (PRD §2.2)', () => {
    assert.match(
      cssContent,
      /font-family:[^;]*'Inter'/,
      'Body must prioritize Inter font family'
    )
    assert.match(
      cssContent,
      /font-weight:\s*600;/,
      'Heading and bold classes must clamp to 600 max weight'
    )
    assert.match(
      cssContent,
      /text-transform:\s*none;/,
      'Headings and buttons must enforce sentence case'
    )
  })

  it('defines dark theme semantic tokens preserving platform identity (PRD §2.1 & Light/Dark Plan)', () => {
    assert.ok(cssContent.includes('.dark {'), 'Must declare .dark class scope')
    assert.match(
      cssContent,
      /--bg-primary:\s*#09090B;/i,
      'Dark canvas should be #09090B'
    )
    assert.match(
      cssContent,
      /--bg-secondary:\s*#111113;/i,
      'Dark secondary surface should be #111113'
    )
    assert.match(
      cssContent,
      /--text-primary:\s*#FAFAFA;/i,
      'Dark primary text should be #FAFAFA'
    )
    assert.match(
      cssContent,
      /--accent:\s*#F9F9F9;/i,
      'Dark primary action accent should be #F9F9F9'
    )
  })

  it('implements accessible border color for active state and focus without ring/outline-offset per user directive', () => {
    assert.match(
      cssContent,
      /border-color:\s*var\(--action-primary\)\s*!important/,
      'Must enforce border-color: var(--action-primary) on focus and active states'
    )
    assert.match(
      cssContent,
      /\*:focus:not\(:focus-visible\)\s*{\s*outline:\s*none\s*!important;/,
      'Pure mouse clicks must not display distracting focus flashes'
    )
  })
})

describe('Global UI Primitives & Interaction Library (Phase 2)', () => {
  it('exports all mandated primitives from packages/ui', () => {
    assert.ok(UiExports.Button, 'Button must be exported')
    assert.ok(UiExports.buttonVariants, 'buttonVariants must be exported')
    assert.ok(UiExports.CustomSelect, 'CustomSelect must be exported')
    assert.ok(UiExports.Select, 'Select must be exported')
    assert.ok(UiExports.SimpleTooltip, 'SimpleTooltip must be exported')
    assert.ok(UiExports.Tooltip, 'Tooltip must be exported')
    assert.ok(
      UiExports.ConfirmationDialog,
      'ConfirmationDialog must be exported'
    )
    assert.ok(UiExports.AlertBanner, 'AlertBanner must be exported')
    assert.ok(UiExports.Card, 'Card must be exported')
    assert.ok(UiExports.Badge, 'Badge must be exported')
    assert.ok(UiExports.Input, 'Input must be exported')
    assert.ok(UiExports.Textarea, 'Textarea must be exported')
  })

  it('configures Button with minimum 6px radius, active state, and border focus color', () => {
    const defaultClasses = buttonVariants({ variant: 'default' })
    assert.match(
      defaultClasses,
      /rounded-\[var\(--radius-sm,6px\)\]/,
      'Button must have at least 6px radius'
    )
    assert.match(
      defaultClasses,
      /active:scale-\[0\.98\]/,
      'Button must have active pressed feedback'
    )
    assert.match(
      defaultClasses,
      /focus-visible:border-\[var\(--action-primary\)\]/,
      'Button must have border color on focus'
    )

    // Variants support
    const variants = [
      'default',
      'primary',
      'secondary',
      'outline',
      'ghost',
      'danger',
      'destructive',
    ] as const
    for (const v of variants) {
      const cls = buttonVariants({ variant: v })
      assert.ok(cls.length > 0, `Variant ${v} must generate valid classes`)
    }
  })
})

