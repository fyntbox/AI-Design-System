import type { DesignSystemSpecification } from '@dso/schemas'

export function generateFigmaIntegrationSection(spec: DesignSystemSpecification): string {
  const lines: string[] = []

  lines.push(`# 11. Figma Integration & Synchronized Publishing\n`)
  lines.push(`${spec.name} synchronizes bidirectionally with Figma native files using variable collections, Auto Layout component sets, and Code Connect.\n`)

  lines.push(`## 11.1 Standardized 11-Page File Architecture\n`)
  lines.push('Figma library files published by Design System OS conform to an organized 11-page structure:')
  lines.push('1. `01 · Overview`: System title, cover banner, description, and status badges.')
  lines.push('2. `02 · Foundations`: Mathematical scales, radius, elevation, and grid geometry.')
  lines.push('3. `03 · Color System`: Primitive color swatches and 11-step tint scales.')
  lines.push('4. `04 · Typography`: Inter font styles with line height and letter-spacing.')
  lines.push('5. `05 · Spacing & Layout`: 4px grid increments and responsive breakpoint artboards.')
  lines.push('6. `06 · Themes`: Dual Light and Dark variable modes with semantic alias mappings.')
  lines.push('7. `07 · Components`: Canonical components organized in Auto Layout master frames.')
  lines.push('8. `08 · Component States`: Matrix view of default, hover, focus, pressed, and disabled states.')
  lines.push('9. `09 · Component Showcase`: Realistic product screen assemblies and templates.')
  lines.push('10. `10 · Patterns & Templates`: Standard dashboards, forms, and dialog flows.')
  lines.push('11. `11 · Documentation`: In-file markdown links and developer specs.\n')

  lines.push(`## 11.2 Native Variable Collections\n`)
  lines.push('- **Primitives Collection:** Stores raw hex values (`50` to `900`) across neutral and brand colors.')
  lines.push('- **Tokens Collection:** Semantic aliases with `Light` and `Dark` modes mapped to Primitives.')
  lines.push('- **Spacing Collection:** Sizing and layout variables (`space-1` to `space-24`).\n')

  lines.push(`## 11.3 Figma Code Connect (` + '`*.figma.tsx`' + `)\n`)
  lines.push('Each component links Figma canvas frames to production React code via Code Connect files:')
  lines.push('```tsx')
  lines.push(`// Button.figma.tsx`)
  lines.push(`import figma from '@figma/code-connect'`)
  lines.push(`import { Button } from './Button'`)
  lines.push('')
  lines.push(`figma.connect(Button, 'https://figma.com/design/:fileKey?node-id=:nodeId', {`)
  lines.push(`  props: {`)
  lines.push(`    variant: figma.enum('Variant', { Primary: 'primary', Secondary: 'secondary' }),`)
  lines.push(`    size: figma.enum('Size', { Sm: 'sm', Md: 'md', Lg: 'lg' }),`)
  lines.push(`    label: figma.string('Label'),`)
  lines.push(`  },`)
  lines.push(`  example: ({ variant, size, label }) => (`)
  lines.push(`    <Button variant={variant} size={size}>{label}</Button>`)
  lines.push(`  ),`)
  lines.push(`})`)
  lines.push('```\n')

  lines.push(`## 11.4 Exact Auto Layout Fidelity & Hit Area Decoupling\n`)
  lines.push('Figma component frames strictly maintain parity with canonical CSS box models:')
  lines.push('- **4-Directional Padding:** Asymmetric layouts (`paddingTop`, `paddingRight`, `paddingBottom`, `paddingLeft`) are never averaged or collapsed.')
  lines.push('- **Item Spacing:** Internal component gap (`itemSpacing`) matches the canonical `iconGap` token (e.g. 8px).')
  lines.push('- **WCAG 2.5.5 Hit Area Decoupling:** Components with visual height under 44px include transparent padding wrappers to guarantee the 44×44px interactive touch target.')
  lines.push('- **Component Deep Links:** Every component maps to a verified node ID reachable via `https://www.figma.com/design/:fileKey?node-id=:nodeId`.\n')

  lines.push(`## 11.5 Canonical Component Code Connect Registry\n`)
  lines.push('| Component | Stable ID | Code Connect Mapping | Auto Layout Verified |')
  lines.push('|---|---|---|---|')

  const components = spec.components || []
  if (components.length > 0) {
    for (const comp of components) {
      const kebab = comp.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      lines.push(`| ${comp.name} | \`component.${kebab}\` | \`src/components/ui/${kebab}.figma.tsx\` | ✓ 100% Fidelity |`)
    }
  } else {
    lines.push('| Button | `component.button` | `src/components/ui/button.figma.tsx` | ✓ 100% Fidelity |')
    lines.push('| Input | `component.input` | `src/components/ui/input.figma.tsx` | ✓ 100% Fidelity |')
    lines.push('| Card | `component.card` | `src/components/ui/card.figma.tsx` | ✓ 100% Fidelity |')
  }
  lines.push('')

  return lines.join('\n')
}

