import type { DesignSystemSpecification } from '@dso/schemas'
import { toKebabCase } from '@dso/design-system-core'

export function generateDeveloperReferenceSection(spec: DesignSystemSpecification): string {
  const lines: string[] = []
  const pkgName = `@ds-os/${toKebabCase(spec.name)}`

  lines.push(`# 10. Developer Reference & Implementation Guide\n`)
  lines.push(`Engineering instructions for integrating ${spec.name} into Next.js, Vite, and React 19 codebases.\n`)

  lines.push(`## 10.1 Package Installation\n`)
  lines.push('```bash')
  lines.push(`npm install ${pkgName} tailwindcss @tailwindcss/vite`)
  lines.push('# or')
  lines.push(`pnpm add ${pkgName} tailwindcss @tailwindcss/vite`)
  lines.push('```\n')

  lines.push(`## 10.2 Global Styles & CSS Tokens Import\n`)
  lines.push('Import the compiled design tokens stylesheet at the root of your application (`globals.css` or `main.tsx`):')
  lines.push('```css')
  lines.push(`@import "${pkgName}/styles/variables.css";`)
  lines.push(`@import "${pkgName}/styles/theme.css";`)
  lines.push(`@import "${pkgName}/styles/motion.css";`)
  lines.push('```\n')

  lines.push(`## 10.3 Consuming React Components\n`)
  lines.push('Components are exported as native TypeScript React 19 elements:')
  lines.push('```tsx')
  lines.push(`import { Button, Input, Card, Badge } from '${pkgName}';`)
  lines.push('')
  lines.push('export function DashboardCard() {')
  lines.push('  return (')
  lines.push('    <Card className="p-6">')
  lines.push('      <Badge variant="success">Active</Badge>')
  lines.push('      <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">Project Status</h3>')
  lines.push('      <Button variant="primary" size="md">')
  lines.push('        Deploy System')
  lines.push('      </Button>')
  lines.push('    </Card>')
  lines.push('  );')
  lines.push('}')
  lines.push('```\n')

  lines.push(`## 10.4 CSS Custom Properties Direct Binding\n`)
  lines.push('For custom elements or style-prop escapes, reference CSS variables directly:')
  lines.push('```css')
  lines.push('.custom-panel {')
  lines.push('  background-color: var(--color-surface-secondary);')
  lines.push('  border: 1px solid var(--color-border-default);')
  lines.push('  border-radius: var(--radius-md);')
  lines.push('  padding: var(--spacing-4);')
  lines.push('}')
  lines.push('```\n')

  return lines.join('\n')
}

