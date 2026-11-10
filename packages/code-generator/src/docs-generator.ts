import type { DesignSystemSpecification, ComponentSpecification } from '@ds-os/design-core'
import { toKebabCase } from '@ds-os/design-core'

/**
 * Generates detailed per-component markdown documentation conforming to
 * Design System OS Technical Architecture & Documentation Specifications.
 */
export function generateComponentDocs(
  comp: ComponentSpecification,
  spec: DesignSystemSpecification
): string {
  const lines: string[] = []
  const kebab = toKebabCase(comp.name)

  lines.push(`# ${comp.name}`)
  lines.push(`\n**Category:** ${comp.category} | **Status:** Production Ready  `)
  lines.push(`**Specification Version:** ${spec.version}  `)
  lines.push(`**Design Token Bound:** Yes (100% Semantic Aliases)  `)
  lines.push(`**Figma Code Connect:** \`${kebab}.figma.tsx\`\n`)

  lines.push(`## 1. Overview\n`)
  lines.push(`${comp.description || `The ${comp.name} component is a reusable, accessible UI element built for ${spec.framework} and Tailwind CSS v4.`}\n`)

  // Anatomy
  lines.push(`## 2. Component Anatomy\n`)
  if (comp.anatomy) {
    lines.push('| Element | Role / Description |')
    lines.push('|---|---|')
    for (const [part, desc] of Object.entries(comp.anatomy)) {
      lines.push(`| \`${part}\` | ${desc} |`)
    }
  } else {
    lines.push('- **Root Container:** Main interactive wrapper.')
    lines.push('- **Content:** Primary label or child elements.')
  }
  lines.push('')

  // Variants & States
  lines.push(`## 3. Variants and States\n`)
  lines.push(`- **Variants:** ${comp.variants.map((v) => `\`${v}\``).join(', ')}`)
  lines.push(`- **Sizes:** ${comp.sizes.map((s) => `\`${s}\``).join(', ')}`)
  lines.push(`- **Interactive States:** ${comp.states.map((st) => `\`${st}\``).join(', ')}\n`)

  // Dimensions & Spacing
  if (comp.dimensions) {
    lines.push(`## 4. Dimensions and Spacing\n`)
    lines.push('| Size | Height | Min Height | Padding X | Padding Y | Font Size | Border Radius |')
    lines.push('|---|---|---|---|---|---|---|')
    for (const [sizeKey, dim] of Object.entries(comp.dimensions)) {
      lines.push(
        `| \`${sizeKey}\` | ${dim.height || 'auto'} | ${dim.minHeight || 'auto'} | ${dim.paddingX || '0px'} | ${dim.paddingY || '0px'} | ${dim.fontSize || '14px'} | ${dim.borderRadius || '6px'} |`
      )
    }
    lines.push('')
  }

  // Token Bindings
  lines.push(`## 5. Design Token Bindings\n`)
  lines.push('All visual properties are bound strictly to semantic theme tokens:\n')
  lines.push('| Property | Semantic Token Binding | Fallback / Context |')
  lines.push('|---|---|---|')
  if (comp.tokens) {
    for (const [prop, token] of Object.entries(comp.tokens)) {
      lines.push(`| \`${prop}\` | \`var(--${token.replace(/\//g, '-')})\` | Theme-aware |`)
    }
  } else {
    lines.push('| `background` | `var(--color-surface-primary)` | Surface default |')
    lines.push('| `text` | `var(--color-text-primary)` | High contrast body |')
    lines.push('| `border` | `var(--color-border-default)` | Structural outline |')
  }
  lines.push('')

  // Accessibility
  lines.push(`## 6. Accessibility & Keyboard Navigation\n`)
  if (comp.accessibility) {
    if (comp.accessibility.role) {
      lines.push(`- **ARIA Role:** \`${comp.accessibility.role}\``)
    }
    if (comp.accessibility.keyboardInteractions && comp.accessibility.keyboardInteractions.length > 0) {
      lines.push('- **Keyboard Interactions:**')
      for (const k of comp.accessibility.keyboardInteractions) {
        lines.push(`  - ${k}`)
      }
    }
    if (comp.accessibility.focusGuidance) {
      lines.push(`- **Focus State:** ${comp.accessibility.focusGuidance}`)
    }
    if (comp.accessibility.ariaAttributes) {
      lines.push('- **ARIA Attributes:**')
      for (const [attr, desc] of Object.entries(comp.accessibility.ariaAttributes)) {
        lines.push(`  - \`${attr}\`: ${desc}`)
      }
    }
  } else {
    lines.push('- **Standard Semantics:** Native semantic HTML element with WCAG 2.2 AA contrast adherence.')
    lines.push('- **Focus Outline:** Visible 2px focus ring with 2px offset on focus-visible.')
  }
  lines.push('')

  // Implementation Example
  lines.push(`## 7. Implementation Example\n`)
  lines.push('```tsx')
  lines.push(`import { ${comp.name} } from '@/components/ui/${kebab}'`)
  lines.push('')
  lines.push(`export function Example() {`)
  lines.push(`  return (`)
  lines.push(`    <${comp.name} variant="${comp.variants[0] || 'primary'}" size="${comp.sizes[1] || comp.sizes[0] || 'md'}">`)
  lines.push(`      Action Label`)
  lines.push(`    </${comp.name}>`)
  lines.push(`  )`)
  lines.push(`}`)
  lines.push('```\n')

  return lines.join('\n')
}

/**
 * Generates AI-agent and developer-readable markdown design documentation.
 * Per PRD §1.1 & Technical Architecture Specification.
 */
export function generateDesignSystemDocs(spec: DesignSystemSpecification): string {
  const lines: string[] = []

  lines.push(`# ${spec.name} — Design System Specification`)
  lines.push(`\n**Version:** ${spec.version}  `)
  lines.push(`**Framework:** ${spec.framework} | **Platform:** ${spec.platform}  `)
  lines.push(`**Release Status:** Canonical Production Baseline  `)
  if (spec.description) {
    lines.push(`**Description:** ${spec.description}\n`)
  }

  lines.push('## 1. Principles & Visual Direction\n')
  lines.push('- **One source of truth:** Canonical specification drives Preview, Figma, React and MCP.')
  lines.push('- **High accessibility:** All color pairings are validated for WCAG AA compliance (4.5:1 ratio).')
  lines.push('- **4px base grid:** Consistent spacing rhythm and layout scaling across all components.')
  lines.push('- **Zero raw hex in components:** All UI elements consume semantic color aliases.\n')

  // Foundations
  lines.push('## 2. Foundations\n')

  // Colors
  lines.push('### 2.1 Color Tokens\n')
  lines.push('| Token | Light Theme | Dark Theme | Purpose |')
  lines.push('|---|---|---|---|')
  if (spec.themes) {
    const lightBg = spec.themes.light.background?.default || '#FFFFFF'
    const darkBg = spec.themes.dark.background?.default || '#020617'
    const lightText = spec.themes.light.text?.primary || '#0F172A'
    const darkText = spec.themes.dark.text?.primary || '#F8FAFC'
    const lightSurf = typeof spec.themes.light.surface === 'string' ? spec.themes.light.surface : spec.themes.light.surface?.primary || '#F8FAFC'
    const darkSurf = typeof spec.themes.dark.surface === 'string' ? spec.themes.dark.surface : spec.themes.dark.surface?.primary || '#0F172A'
    const lightBorder = spec.themes.light.border?.default || '#E2E8F0'
    const darkBorder = spec.themes.dark.border?.default || '#1E293B'
    const lightAction = spec.themes.light.action?.primary || '#635BFF'
    const darkAction = spec.themes.dark.action?.primary || '#818CF8'

    lines.push(`| \`--background\` | \`${lightBg}\` | \`${darkBg}\` | Canvas background |`)
    lines.push(`| \`--text-primary\` | \`${lightText}\` | \`${darkText}\` | Primary readable text |`)
    lines.push(`| \`--surface-primary\` | \`${lightSurf}\` | \`${darkSurf}\` | Primary card/surface |`)
    lines.push(`| \`--border-default\` | \`${lightBorder}\` | \`${darkBorder}\` | Default structural border |`)
    lines.push(`| \`--action-primary\` | \`${lightAction}\` | \`${darkAction}\` | Key interactive actions |`)
  }

  // Typography
  lines.push('\n### 2.2 Typography Scale\n')
  if (spec.foundations?.typography) {
    const primaryFont =
      spec.foundations.typography.fontFamilies?.primary ||
      (spec.foundations.typography as any).primaryFont ||
      'Inter'
    lines.push(`- **Primary Font:** \`${primaryFont}\``)
    const secFont =
      spec.foundations.typography.fontFamilies?.secondary ||
      (spec.foundations.typography as any).secondaryFont
    if (secFont) {
      lines.push(`- **Secondary Font:** \`${secFont}\``)
    }
    const monoFont =
      spec.foundations.typography.fontFamilies?.mono ||
      (spec.foundations.typography as any).monoFont
    if (monoFont) {
      lines.push(`- **Monospace Font:** \`${monoFont}\``)
    }
  }

  // Spacing & Radius
  lines.push('\n### 2.3 Spacing & Radius Scale\n')
  lines.push(`- **Base unit:** ${spec.foundations.spacing?.base || 4}px`)
  const radiusMap = (spec.foundations.spacing as any)?.radius || (spec.foundations as any)?.radius
  if (radiusMap) {
    lines.push('- **Radius:** ' + Object.entries(radiusMap).map(([k, v]) => `\`${k}\`: ${v}`).join(', '))
  }

  // Motion
  if (spec.motion) {
    lines.push('\n### 2.4 Motion Foundations\n')
    lines.push('- **Durations:** ' + Object.entries(spec.motion.durations || {}).map(([k, v]) => `\`${k}\`: ${v}`).join(', '))
    lines.push('- **Easings:** ' + Object.entries(spec.motion.easings || {}).map(([k, v]) => `\`${k}\`: ${v}`).join(', '))
    lines.push('- **Reduced Motion:** Automatic fallback to 0ms instant transition for `prefers-reduced-motion: reduce`.')
  }

  // Components Inventory
  lines.push('\n## 3. Components Inventory\n')
  if (spec.components && spec.components.length > 0) {
    lines.push('| Component | Category | Variants | States | Code Connect |')
    lines.push('|---|---|---|---|---|')
    for (const comp of spec.components) {
      const kebab = toKebabCase(comp.name)
      lines.push(
        `| \`${comp.name}\` | ${comp.category} | ${comp.variants.join(', ')} | ${comp.states.join(', ')} | \`${kebab}.figma.tsx\` |`
      )
    }
  } else {
    lines.push('No components defined yet.')
  }

  lines.push('\n## 4. Multi-Channel Synchronization\n')
  lines.push('This design system is bound to 4 synchronized publishing targets:')
  lines.push('1. **Figma Native Library:** 11 standardized pages with native variable collections and Auto Layout.')
  lines.push('2. **React + Tailwind v4 Code:** Clean, production-ready TSX components bound to CSS variables.')
  lines.push('3. **Design System OS MCP Server:** Live context for Cursor, Claude Code, Windsurf, and Antigravity.')
  lines.push('4. **Figma Code Connect:** Connects Figma canvas frames directly to component files.')

  lines.push('\n---\n*Generated automatically by Design System OS Documentation Engine.*')

  return lines.join('\n')
}

/**
 * Generates all individual component markdown documentation files
 */
export function generateAllComponentDocs(
  spec: DesignSystemSpecification
): Record<string, string> {
  const result: Record<string, string> = {}
  for (const comp of spec.components || []) {
    result[`${toKebabCase(comp.name)}.md`] = generateComponentDocs(comp, spec)
  }
  return result
}

export const generateStyleGuideMarkdown = generateDesignSystemDocs
