import type { DesignSystemSpecification } from '@dso/schemas'

export function generateColorTokenTable(spec: DesignSystemSpecification): string {
  const lines: string[] = []
  lines.push('| Token | Light Theme | Dark Theme | Purpose |')
  lines.push('|---|---|---|---|')

  if (spec.themes) {
    const light = spec.themes.light
    const dark = spec.themes.dark

    const lightColors = (light as any).colors || light
    const darkColors = (dark as any).colors || dark

    const lightBg = lightColors.background?.default || '#FFFFFF'
    const darkBg = darkColors.background?.default || '#020617'
    const lightText = lightColors.text?.primary || '#0F172A'
    const darkText = darkColors.text?.primary || '#F8FAFC'
    const lightSurf = typeof lightColors.surface === 'string' ? lightColors.surface : lightColors.surface?.primary || '#F8FAFC'
    const darkSurf = typeof darkColors.surface === 'string' ? darkColors.surface : darkColors.surface?.primary || '#0F172A'
    const lightBorder = lightColors.border?.default || '#E2E8F0'
    const darkBorder = darkColors.border?.default || '#1E293B'
    const lightAction = lightColors.action?.primary || '#635BFF'
    const darkAction = darkColors.action?.primary || '#818CF8'

    lines.push(`| \`--background\` | \`${lightBg}\` | \`${darkBg}\` | Canvas background |`)
    lines.push(`| \`--text-primary\` | \`${lightText}\` | \`${darkText}\` | Primary readable text |`)
    lines.push(`| \`--surface-primary\` | \`${lightSurf}\` | \`${darkSurf}\` | Primary card/surface |`)
    lines.push(`| \`--border-default\` | \`${lightBorder}\` | \`${darkBorder}\` | Default structural border |`)
    lines.push(`| \`--action-primary\` | \`${lightAction}\` | \`${darkAction}\` | Key interactive actions |`)
  }

  return lines.join('\n')
}

export function generateSpacingTokenTable(spec: DesignSystemSpecification): string {
  const lines: string[] = []
  lines.push('| Step | Value | Pixels | Rem (16px base) |')
  lines.push('|---|---|---|---|')

  const scale = spec.foundations?.spacing?.scale || {}
  for (const [step, val] of Object.entries(scale)) {
    const px = typeof val === 'number' ? val : parseInt(String(val), 10) || 0
    const rem = `${(px / 16).toFixed(3)}rem`
    lines.push(`| \`${step}\` | \`${val}\` | ${px}px | ${rem} |`)
  }

  return lines.join('\n')
}

