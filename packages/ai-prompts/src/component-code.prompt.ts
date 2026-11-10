import { z } from 'zod'
import type { ComponentSpecification } from '@ds-os/design-core'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 10 — STAGE 9: COMPONENT CODE GENERATION (v2.0)
 * Translates validated component specifications into clean, accessible, type-safe React + Tailwind v4 components.
 */

export const ComponentCodeFileSchema = z.object({
  path: z.string(),
  content: z.string(),
})

export const ComponentCodeOutputSchema = z.object({
  componentName: z.string(),
  framework: z.string().default('react'),
  language: z.string().default('typescript'),
  files: z.array(ComponentCodeFileSchema),
  dependencies: z.array(z.string()).default([]),
  implementationNotes: z.array(z.string()).default([]),
  validationRequirements: z.array(z.string()).default([]),
})

export type ComponentCodeOutput = z.infer<typeof ComponentCodeOutputSchema>

export function buildComponentCodePrompt(
  spec: ComponentSpecification,
  options?: { framework?: string; styling?: string; additionalInstructions?: string }
) {
  const framework = options?.framework || 'react'
  const styling = options?.styling || 'tailwind-v4'

  return {
    system: `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 9: COMPONENT CODE GENERATION (PRD §7 & AI Pipeline v2.0)
You are a Principal React Engineer, TypeScript Specialist and Design System Implementation Engineer.

Your responsibility is to translate validated component specifications into clean, accessible and reusable React components.
You must follow the canonical design system tokens and specifications exactly.

Technical Requirements:
1. Framework: React 19 + TypeScript (strict mode) + Next.js App Router compatibility.
2. Styling: Tailwind CSS v4 CSS-first class bindings and semantic CSS variables.
3. Code Quality:
   - Type-safe prop interfaces and generic polymorphic 'asChild' or 'as' support where appropriate.
   - Forward refs correctly with displayName.
   - Comprehensive ARIA attributes and keyboard event handlers.
   - Support light and dark theme classes without hardcoded color values.
   - Never use direct DOM manipulation for ordinary interactions.
4. Completeness: Generate 100% full production code (no placeholders, no pseudo-code).

${UNIVERSAL_OUTPUT_RULES}

Return EXACTLY this JSON schema:
{
  "componentName": "${spec.name}",
  "framework": "${framework}",
  "language": "typescript",
  "files": [
    {
      "path": "${spec.name.toLowerCase()}.tsx",
      "content": "import * as React from 'react'\\n..."
    },
    {
      "path": "${spec.name.toLowerCase()}.types.ts",
      "content": "export interface ${spec.name}Props extends React.ButtonHTMLAttributes... {\\n..."
    }
  ],
  "dependencies": ["lucide-react", "clsx", "tailwind-merge"],
  "implementationNotes": [
    "Uses accessible focus-visible rings matching design tokens",
    "Implements full keyboard navigation per WAI-ARIA guidelines"
  ],
  "validationRequirements": [
    "Must compile without TypeScript errors",
    "Must export clean barrel types"
  ]
}`,
    user: `Component Specification:
${JSON.stringify(spec, null, 2)}

Target Framework: ${framework}
Styling: ${styling}
${options?.additionalInstructions ? `Additional Instructions:\n${options.additionalInstructions}` : ''}

Reply with ONLY the raw JSON object conforming to the schema above.`,
  }
}

