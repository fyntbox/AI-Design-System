import type { DesignSystemSpecification } from '@dso/schemas'

export function generateLayoutSection(spec: DesignSystemSpecification): string {
  const lines: string[] = []

  lines.push(`# 04. Layout System & Responsive Grid\n`)
  lines.push(`The layout architecture provides predictable alignment, responsive fluidity, and structural consistency across all screens.\n`)

  lines.push(`## 4.1 Responsive Breakpoints\n`)
  lines.push('| Breakpoint | Minimum Width | Device Profile | Target Sizing |')
  lines.push('|---|---|---|---|')
  lines.push('| `sm` | 640px | Large Mobile / Small Tablet | Touch-first, stacked full-width controls |')
  lines.push('| `md` | 768px | Tablets in Portrait | Dual-column layouts, inline button groups |')
  lines.push('| `lg` | 1024px | Laptops / Desktop | Multi-column grids, fixed sidebars |')
  lines.push('| `xl` | 1280px | Standard Desktop Monitors | Maximum content containment (1280px) |')
  lines.push('| `2xl` | 1536px | Ultra-wide Screens | Centered container, extended margins |\n')

  lines.push(`## 4.2 12-Column Responsive Grid\n`)
  lines.push('- **Total Columns:** 12 columns across tablet and desktop.')
  lines.push('- **Gutter Width:** `16px` on mobile/tablet, `24px` on desktop.')
  lines.push('- **Outer Margins:** `16px` minimum on mobile, `32px` on desktop.')
  lines.push('- **Max Container Bounds:** `1280px` centered with `mx-auto`.\n')

  lines.push(`## 4.3 Vertical Rhythm & Spacing Rules\n`)
  lines.push('1. **Micro-spacing (2px - 8px):** Within atomic components (icon to text, input padding).')
  lines.push('2. **Component Spacing (12px - 24px):** Between adjacent form fields, list items, and card controls.')
  lines.push('3. **Section Spacing (32px - 64px):** Between distinct sections, cards, and page header groups.\n')

  return lines.join('\n')
}

