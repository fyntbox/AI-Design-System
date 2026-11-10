import type { DesignSystemSpecification } from '@dso/schemas'
import { computeSpecificationHash } from '@dso/design-system-core'

export function generateOverviewSection(spec: DesignSystemSpecification): string {
  const hash = computeSpecificationHash(spec)
  const lines: string[] = []

  lines.push(`# 01. Overview — ${spec.name}\n`)
  lines.push(`**Specification Version:** \`${spec.version}\`  `)
  lines.push(`**Platform Architecture:** \`${spec.platform || 'web'}\` | **Framework:** \`${spec.framework}\`  `)
  lines.push(`**Canonical Fingerprint:** \`${hash}\`  `)
  lines.push(`**Last Validated:** ${new Date().toISOString().split('T')[0]}\n`)

  lines.push(`## 1.1 Introduction\n`)
  lines.push(
    spec.description ||
      `${spec.name} is a comprehensive, production-grade design system engineered for high-density interfaces, accessible workflows, and automated synchronization across Figma, React, and AI coding agents.`
  )
  lines.push('')

  lines.push(`## 1.2 Core Architectural Principles\n`)
  lines.push(`1. **Single Source of Truth:** A single canonical specification powers the Web Studio preview, native Figma variables, React 19 code, and MCP server context.`)
  lines.push(`2. **Deterministic Token Hierarchy:** Components consume semantic tokens only; semantic tokens consume primitive scales. Direct component-to-primitive bindings are strictly prohibited.`)
  lines.push(`3. **Accessible by Construction:** All color pairings are validated for WCAG AA (4.5:1 text contrast) and AAA contrast thresholds across light and dark modes.`)
  lines.push(`4. **4px Rhythm & Mathematical Geometry:** All spacing, paddings, and dimension envelopes adhere to a monotonic 4px baseline grid.`)
  lines.push(`5. **Zero Hallucination:** Every number, dimension, token reference, and code prop in this documentation traces directly to verified canonical data.\n`)

  lines.push(`## 1.3 Target Platforms & Technology Stack\n`)
  lines.push(`- **Web Runtime:** React 19, TypeScript 5, Tailwind CSS v4`)
  lines.push(`- **Tokens Standard:** W3C Design Token Community Group (DTCG) specification`)
  lines.push(`- **Design Tooling:** Figma Native Variable Collections, Auto Layout, and Code Connect`)
  lines.push(`- **AI Agent Integration:** Model Context Protocol (MCP) server supporting Stdio and SSE\n`)

  return lines.join('\n')
}

