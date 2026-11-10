import type { DesignSystemSpecification } from '@dso/schemas'

export function generateUsageGuidelinesSection(spec: DesignSystemSpecification): string {
  const lines: string[] = []

  lines.push(`# 09. Usage Guidelines & Composition Rules\n`)
  lines.push(`Guiding principles for designers and developers when assembling user workflows in ${spec.name}.\n`)

  lines.push(`## 9.1 Component Selection Tree\n`)
  lines.push('- **Primary Workflow Action:** Use `<Button variant="primary">` (limit to at most one per view).')
  lines.push('- **Secondary or Cancel Action:** Use `<Button variant="outline">` or `variant="ghost"`.')
  lines.push('- **Single Choice from <= 4 Options:** Use `<RadioGroup>` or `<SegmentedControl>`.')
  lines.push('- **Single Choice from > 4 Options:** Use `<Select>` or `<Combobox>`.')
  lines.push('- **Binary Toggle:** Use `<Switch>` for instant persistent settings; use `<Checkbox>` for form submissions.')
  lines.push('- **Inline Status:** Use `<Badge>` with status color tokens (`success`, `warning`, `error`, `info`).\n')

  lines.push(`## 9.2 Do's and Don'ts\n`)
  lines.push('| Category | Do | Do Not |')
  lines.push('|---|---|---|')
  lines.push('| **Color Tokens** | Use semantic aliases like `color/action/primary` | Never hardcode raw hex values like `#2563eb` |')
  lines.push('| **Spacing** | Use integer multiples of 4px (`gap-2`, `gap-4`, `p-4`) | Never invent arbitrary padding like `padding: 13px 7px` |')
  lines.push('| **Buttons** | Provide clear action verbs ("Save changes", "Export ZIP") | Avoid generic labels ("OK", "Click here") |')
  lines.push('| **Forms** | Always associate `<Label>` with input via `htmlFor` | Never rely exclusively on placeholder text for labels |')
  lines.push('| **Contrast** | Adhere to 4.5:1 text contrast on all surfaces | Never place light text on soft tints without contrast checks |\n')

  return lines.join('\n')
}

