import type { DesignSystemSpecification } from '@ds-os/design-core'

/**
 * Generates AI-agent and developer-readable markdown design documentation.
 * Per PRD §1.1 & §10.3.
 */
export function generateDesignSystemDocs(spec: DesignSystemSpecification): string {
  const lines: string[] = []

  lines.push(`# ${spec.name} — Design System Specification`)
  lines.push(`\n**Version:** ${spec.version}  `)
  lines.push(`**Framework:** ${spec.framework} | **Platform:** ${spec.platform}  `)
  if (spec.description) {
    lines.push(`**Description:** ${spec.description}\n`)
  }

  lines.push('## 1. Principles & Visual Direction\n')
  lines.push('- **One source of truth:** Tokens drive CSS, Tailwind, React and Figma.')
  lines.push('- **High accessibility:** All color pairings are validated for WCAG AA compliance.')
  lines.push('- **4px base grid:** Consistent spacing rhythm across all components.\n')

  lines.push('## 2. Foundations\n')

  // Colors
  lines.push('### 2.1 Color Tokens\n')
  lines.push('| Token | Light Theme | Dark Theme | Purpose |')
  lines.push('|---|---|---|---|')
  if (spec.themes) {
    lines.push(`| \`--background\` | \`${spec.themes.light.background.default}\` | \`${spec.themes.dark.background.default}\` | Canvas background |`)
    lines.push(`| \`--text-primary\` | \`${spec.themes.light.text.primary}\` | \`${spec.themes.dark.text.primary}\` | Primary readable text |`)
    lines.push(`| \`--surface-primary\` | \`${spec.themes.light.surface.primary}\` | \`${spec.themes.dark.surface.primary}\` | Primary card/surface |`)
    lines.push(`| \`--border-default\` | \`${spec.themes.light.border.default}\` | \`${spec.themes.dark.border.default}\` | Default structural border |`)
    lines.push(`| \`--action-primary\` | \`${spec.themes.light.action.primary}\` | \`${spec.themes.dark.action.primary}\` | Key interactive actions |`)
  }

  // Typography
  lines.push('\n### 2.2 Typography Scale\n')
  if (spec.foundations?.typography) {
    lines.push(`- **Primary Font:** \`${spec.foundations.typography.fontFamilies.primary}\``)
    if (spec.foundations.typography.fontFamilies.secondary) {
      lines.push(`- **Secondary Font:** \`${spec.foundations.typography.fontFamilies.secondary}\``)
    }
  }

  // Spacing & Radius
  lines.push('\n### 2.3 Spacing & Radius Scale\n')
  lines.push(`- **Base unit:** ${spec.foundations.spacing?.base || 4}px`)
  if (spec.foundations.spacing?.radius) {
    lines.push('- **Radius:** ' + Object.entries(spec.foundations.spacing.radius).map(([k, v]) => `\`${k}\`: ${v}`).join(', '))
  }

  // Components
  lines.push('\n## 3. Components Inventory\n')
  if (spec.components && spec.components.length > 0) {
    lines.push('| Component | Category | Variants | States |')
    lines.push('|---|---|---|---|')
    for (const comp of spec.components) {
      lines.push(`| \`${comp.name}\` | ${comp.category} | ${comp.variants.join(', ')} | ${comp.states.join(', ')} |`)
    }
  } else {
    lines.push('No components defined yet.')
  }

  lines.push('\n---\n*Generated automatically by Design System OS.*')

  return lines.join('\n')
}

export const generateStyleGuideMarkdown = generateDesignSystemDocs


