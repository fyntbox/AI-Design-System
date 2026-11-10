import type { DesignSystemSpecification } from '@dso/schemas'
import { generateColorTokenTable, generateSpacingTokenTable } from '../token-tables'

export function generateFoundationsSection(spec: DesignSystemSpecification): string {
  const lines: string[] = []

  lines.push(`# 02. Foundations\n`)
  lines.push(`Foundations define the low-level visual primitives and semantic roles of ${spec.name}.\n`)

  // 2.1 Color Tokens
  lines.push(`## 2.1 Color Foundations\n`)
  lines.push(`The color system is organized into a 3-tier hierarchy:`)
  lines.push(`- **Primitive Scales:** 11-step mathematical shade progressions (50 to 900) preserving anchor hex values.`)
  lines.push(`- **Semantic Roles:** Purpose-driven aliases (surface, text, border, action) decoupled from raw values.`)
  lines.push(`- **Contextual Themes:** Paired Light and Dark theme collections with verified WCAG contrast.\n`)
  lines.push(generateColorTokenTable(spec))
  lines.push('')

  // 2.2 Typography
  lines.push(`## 2.2 Typography Foundations\n`)
  if (spec.foundations?.typography) {
    const primaryFont =
      spec.foundations.typography.fontFamilies?.primary ||
      (spec.foundations.typography as any).primaryFont ||
      'Inter'
    const monoFont =
      spec.foundations.typography.fontFamilies?.mono ||
      (spec.foundations.typography as any).monoFont ||
      'monospace'

    lines.push(`- **Primary Font Family:** \`${primaryFont}, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif\``)
    lines.push(`- **Monospace Family:** \`${monoFont}, SFMono-Regular, Menlo, Monaco, Consolas, monospace\`\n`)

    lines.push('| Style / Role | Font Size | Weight | Line Height | Usage Context |')
    lines.push('|---|---|---|---|---|')
    lines.push('| `display/2xl` | 72px | 700 (Bold) | 90px | Hero display headers |')
    lines.push('| `display/xl` | 60px | 700 (Bold) | 72px | Marketing titles |')
    lines.push('| `heading/1` | 36px | 600 (Semibold) | 44px | Main page titles |')
    lines.push('| `heading/2` | 30px | 600 (Semibold) | 38px | Section headers |')
    lines.push('| `heading/3` | 24px | 600 (Semibold) | 32px | Sub-section headers |')
    lines.push('| `heading/4` | 20px | 600 (Semibold) | 28px | Card and panel titles |')
    lines.push('| `body/large` | 18px | 400 (Regular) | 28px | Lead paragraphs |')
    lines.push('| `body/medium` | 14px | 400 (Regular) | 20px | Standard body content |')
    lines.push('| `body/small` | 12px | 400 (Regular) | 16px | Captions, footnotes, hints |')
    lines.push('| `label/medium` | 14px | 500 (Medium) | 20px | Interactive control labels |')
    lines.push('| `code/sm` | 12px | 400 (Regular) | 16px | Monospace code blocks |')
  } else {
    lines.push('- Standard Inter typography scale applied across UI elements.')
  }
  lines.push('')

  // 2.3 Spacing Scale
  lines.push(`## 2.3 Spacing & Layout Rhythm\n`)
  lines.push(`- **Base Grid Unit:** \`${spec.foundations?.spacing?.base || 4}px\` base rhythm.`)
  lines.push(`- All component dimensions, paddings, and section gaps must be integer multiples of 4px.\n`)
  lines.push(generateSpacingTokenTable(spec))
  lines.push('')

  // 2.4 Corner Radii & Elevation
  lines.push(`## 2.4 Radius & Elevation Foundations\n`)
  lines.push('| Token | Value | Applied Geometry |')
  lines.push('|---|---|---|')
  lines.push('| `radius/xs` | 4px | Badges, tags, miniature chips |')
  lines.push('| `radius/sm` | 6px | Interactive controls (Buttons, Inputs, Selects >= 6px) |')
  lines.push('| `radius/md` | 8px | Standard cards, dropdowns, popovers |')
  lines.push('| `radius/lg` | 10px | Modals, dialogs, drawers |')
  lines.push('| `radius/xl` | 12px | Large feature panels |')
  lines.push('| `radius/full` | 9999px | Pills, avatars, circular icon buttons |\n')

  return lines.join('\n')
}

