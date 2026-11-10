import type { DesignSystemSpecification } from '@dso/schemas'

export function generateInteractionGuidelinesSection(spec: DesignSystemSpecification): string {
  const lines: string[] = []

  lines.push(`# 07. Interaction Guidelines\n`)
  lines.push(`Standardized interactive state behaviors across ${spec.name} controls:\n`)

  lines.push(`## 7.1 State Progression Hierarchy\n`)
  lines.push('| State | Trigger Condition | Visual Transformation | Accessibility Requirement |')
  lines.push('|---|---|---|---|')
  lines.push('| `Default` | Component mounted, resting | Neutral semantic surface and border | Standard contrast AA (4.5:1) |')
  lines.push('| `Hover` | Cursor enters bounding box | Subtle background tint transition (150ms) | Cursor pointer, no layout shift |')
  lines.push('| `Focus` | Keyboard Tab navigation | Visible 2px outline using `color/border/focus` | WCAG 2.4.7 visible focus pass |')
  lines.push('| `Pressed / Active` | MouseDown or KeyDown Space/Enter | Scale transform (0.98) or pressed token | Instant visual feedback |')
  lines.push('| `Disabled` | `disabled` prop or permission block | 50% opacity, `cursor: not-allowed` | `aria-disabled="true"`, non-focusable |')
  lines.push('| `Loading` | Asynchronous submission pending | Replaces content with Spinner | `aria-busy="true"`, suppresses duplicate clicks |')
  lines.push('| `Error / Invalid` | Validation rule failure | Border transitions to `color/status/error` | `aria-invalid="true"`, connected error message |\n')

  lines.push(`## 7.2 Focus Indicator Standards\n`)
  lines.push('- **Color:** Bound strictly to `color/border/focus` (or `--action-primary`).')
  lines.push('- **Thickness:** Exactly `2px` solid outline.')
  lines.push('- **Trigger:** Applied exclusively on `:focus-visible` (keyboard navigation) to prevent distracting outlines or border flashes on mouse clicks.')
  lines.push('- **Mouse & Touch Interactions:** Mouse clicks and tap events must never trigger border flashes, outline rings, or focus state overrides.')
  lines.push('- **No Clipping:** Never apply `overflow: hidden` on focusable control parents without padding for the outline.\n')

  lines.push(`## 7.3 Touch Targets & Hit Envelopes\n`)
  lines.push('- Interactive hit targets must measure at least **44px x 44px** per WCAG 2.5.5, even if visual height is 32px or 36px.\n')

  return lines.join('\n')
}

