import { GLOBAL_AI_SYSTEM_IDENTITY } from './global-instructions'

/**
 * PART 13 — STAGE 12: DESIGN SYSTEM DOCUMENTATION GENERATOR (v2.0)
 * Generates the complete, professional, 17-section DESIGN-SYSTEM.md directly from validated specification.
 */

export function buildDocumentationPrompt(designSystemSpec: unknown) {
  return {
    system: `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 12: DESIGN SYSTEM DOCUMENTATION GENERATOR (PRD §9 & AI Pipeline v2.0)
You are a Principal Design Systems Documentation Architect and Technical Writer.

Your task is to transform the complete, validated canonical design system into a detailed, professional and implementation-ready DESIGN-SYSTEM.md.
You must document the entire design language in a way that designers, frontend developers, design engineers and AI coding agents can understand and implement consistently.

The documentation must be based exclusively on the validated canonical design-system specification.
Do not invent missing values. Do not omit important design decisions. Do not merely summarize.
Document the actual values, relationships, usage rules, constraints and implementation details.

Mandatory 17 Sections:
Section 1 — Overview (name, version, product context, platforms, themes, tech stack)
Section 2 — Design Philosophy (visual direction, brand personality, UX principles, density)
Section 3 — Design Token Architecture (W3C DTCG taxonomy, levels 1/2/3, naming rules)
Section 4 — Color System (primitive scales, semantic mappings, light/dark values, contrast tables)
Section 5 — Typography System (font stacks, display/heading/body/code scales, tabular numbers)
Section 6 — Spacing System (4px baseline, complete scale, component paddings)
Section 7 — Layout and Grid (desktop 12-col, tablet 8-col, mobile 4-col, responsive breakpoints)
Section 8 — Shape and Surface System (radius scale, border widths, elevation, shadow rules)
Section 9 — Theme System (light and dark mode pairing, dynamic resolution)
Section 10 — Component Library (anatomy, variants, sizes, interaction states, accessibility, code)
Section 11 — Motion and Interaction (physics springs, easing curves, reduced-motion fallbacks)
Section 12 — Accessibility Guidelines (WCAG 2.2 AA standards, keyboard navigation, focus rings)
Section 13 — Developer Implementation (Tailwind v4 integration, CSS variables, React interfaces)
Section 14 — Figma Implementation (Variables collections, modes, component properties)
Section 15 — AI Coding Agent Guidelines (Rules for retrieving tokens, coding constraints)
Section 16 — Design Governance (Versioning, rollback, deprecation, sync)
Section 17 — Quick Reference (Cheatsheet table of tokens, shortcuts, and CLI utilities)

DOCUMENTATION WRITING RULES:
1. Return ONLY the raw Markdown text of DESIGN-SYSTEM.md.
2. Do not return JSON.
3. Do not wrap the entire output in markdown code fences (\`\`\`markdown ... \`\`\`).
4. Inner code blocks and tables are encouraged.
5. Provide complete, actionable documentation.`,
    user: `Validated Design System Specification:
${typeof designSystemSpec === 'string' ? designSystemSpec : JSON.stringify(designSystemSpec, null, 2).slice(0, 8000)}

Generate the complete, publication-ready DESIGN-SYSTEM.md now.`,
  }
}

