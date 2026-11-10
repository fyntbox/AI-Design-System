import type { DesignSystemSpecification } from '@dso/schemas'
import { computeSpecificationHash } from '@dso/design-system-core'

/**
 * Generates AGENTS.md tailored for AI coding agents (Antigravity, Cursor, Claude Code, Windsurf).
 * Provides concise, deterministic, machine-readable instructions and compliance guardrails.
 */
export function generateAgentDocs(spec: DesignSystemSpecification): string {
  const hash = computeSpecificationHash(spec)
  const lines: string[] = []

  lines.push(`# AGENTS.md — Design System Context & Compliance Instructions\n`)
  lines.push(`> Authoritative Agent Instructions for ${spec.name} (v${spec.version}, Hash: \`${hash}\`).`)
  lines.push(`> Connected MCP Server: \`design-system-os\`\n`)

  lines.push(`## 1. Prime Directives for Coding Agents\n`)
  lines.push(`Before writing, modifying, or refactoring any UI component or view:`)
  lines.push(`1. **Retrieve Canonical Spec:** Call MCP tool \`get_design_system\` or query \`design-system://manifest\`.`)
  lines.push(`2. **Reuse Existing Components:** Check \`design-system://components\` before creating new elements.`)
  lines.push(`3. **Never Hardcode Hex Colors:** Always use semantic tokens (e.g. \`var(--color-action-primary)\` or Tailwind class \`bg-[var(--action-primary)]\`). Raw hex values like \`#2563eb\` are strictly prohibited in components.`)
  lines.push(`4. **Respect 4px Grid Spacing:** All margins, paddings, and gaps must strictly adhere to the 4px baseline scale (\`4px\`, \`8px\`, \`12px\`, \`16px\`, \`24px\`, etc.).`)
  lines.push(`5. **Preserve 4-Way Padding:** Never replace asymmetric padding with uniform padding. Consult \`get_component_dimensions\` for exact top, right, bottom, and left values.`)
  lines.push(`6. **Adhere to Touch Hit Areas:** Maintain at least **44px** interactive touch target envelopes for all interactive controls (buttons, inputs, selects, toggles) per WCAG 2.5.5.\n`)

  lines.push(`## 2. Non-Negotiable Prohibitions (Never Do This)\n`)
  lines.push(`- **NEVER** invent component variants or sizes not defined in the canonical specification.`)
  lines.push(`- **NEVER** introduce ad-hoc spacing values (e.g. \`padding: 13px\`, \`gap: 7px\`).`)
  lines.push(`- **NEVER** strip focus indicators (\`outline: none\`) without providing a visible focus ring.`)
  lines.push(`- **NEVER** omit accessibility attributes: buttons must have accessible names, inputs must have connected labels.`)
  lines.push(`- **NEVER** invent arbitrary component properties not present in the exported TypeScript interfaces.\n`)

  lines.push(`## 3. When a Component is Missing\n`)
  lines.push(`1. Check if an existing component in \`design-system://components\` can be composed or extended via variants.`)
  lines.push(`2. If a new component is strictly necessary, construct it using standard semantic tokens and 4px spacing.`)
  lines.push(`3. Do not modify established canonical component APIs without user approval.\n`)

  lines.push(`## 4. MCP Tools Quick Reference\n`)
  lines.push(`- \`get_design_tokens\`: Query color, typography, or spacing scales.`)
  lines.push(`- \`get_component\`: Inspect component anatomy, props, and variants.`)
  lines.push(`- \`get_component_dimensions\`: Inspect exact height, width, and 4-directional padding.`)
  lines.push(`- \`get_component_spacing\`: Inspect icon dimensions and icon-to-label separation gaps.`)
  lines.push(`- \`validate_design_system_compliance\`: Audit code for token violations before concluding task.\n`)

  return lines.join('\n')
}

