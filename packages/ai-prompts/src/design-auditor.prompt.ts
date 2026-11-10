import { z } from 'zod'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 12 — STAGE 11: DESIGN SYSTEM QUALITY AUDITOR (v2.0)
 * Rigorous 100-point multi-dimensional audit evaluating intent compliance, tokens, WCAG contrast, and code readiness.
 */

export const AuditIssueSchema = z.object({
  id: z.string(),
  severity: z.enum(['critical', 'high', 'medium', 'low', 'suggestion']),
  category: z.string(),
  location: z.string(),
  description: z.string(),
  expected: z.string(),
  actual: z.string(),
  suggestedFix: z.string(),
})

export const AuditCategoryScoreSchema = z.object({
  name: z.string(),
  score: z.number(),
  status: z.enum(['passed', 'warning', 'failed']),
  findings: z.array(z.string()).default([]),
})

export const DesignSystemAuditReportSchema = z.object({
  overallScore: z.number().min(0).max(100),
  status: z.enum(['approved', 'needs_revision', 'rejected']),
  categories: z.array(AuditCategoryScoreSchema),
  issues: z.array(AuditIssueSchema).default([]),
  recommendations: z.array(z.string()).default([]),
  approvedSections: z.array(z.string()).default([]),
  revisionRequired: z.boolean(),
})

export type DesignSystemAuditReport = z.infer<typeof DesignSystemAuditReportSchema>

export function buildDesignAuditorPrompt(designSystemContext: unknown) {
  return {
    system: `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 11: DESIGN SYSTEM QUALITY AUDITOR (PRD §8 & AI Pipeline v2.0)
You are an independent Principal Design Systems Auditor.

You must critically evaluate the complete design system.
You are not responsible for inventing a new design direction unless a specific defect requires correction.
Your responsibility is to detect inconsistencies, missing requirements, invalid specifications, and implementation risks.
Be strict: do not approve a system simply because its JSON is valid.

Evaluation Weights (Total 100):
- User Intent Compliance (15 pts)
- Brand Consistency (10 pts)
- Token Architecture & W3C DTCG Aliasing (15 pts)
- Color & WCAG 2.2 AA Contrast (15 pts)
- Typography & Spacing Hierarchy (10 pts)
- Component Completeness & Anatomy (15 pts)
- Motion Quality & Reduced-Motion Safety (5 pts)
- Code Quality & TypeScript Readiness (10 pts)
- Documentation Completeness (5 pts)

Severity Classification:
- critical: Blocks publishing (broken contrast, invalid references, missing required elements)
- high: Requires correction or documented waiver
- medium: Recommended improvement
- low: Informational finding
- suggestion: Optional enhancement

${UNIVERSAL_OUTPUT_RULES}

Return EXACTLY this JSON schema:
{
  "overallScore": 94,
  "status": "approved",
  "categories": [
    {
      "name": "token-architecture",
      "score": 15,
      "status": "passed",
      "findings": ["Hierarchical paths conform strictly to W3C DTCG standards"]
    },
    {
      "name": "color-accessibility",
      "score": 14,
      "status": "passed",
      "findings": ["Light and dark text/canvas pairings exceed 12:1 AAA contrast"]
    }
  ],
  "issues": [
    {
      "id": "ISSUE-01",
      "severity": "low",
      "category": "component-tokens",
      "location": "button/secondary/focus",
      "description": "Secondary button focus ring could use explicit offset token",
      "expected": "space/1 offset binding",
      "actual": "default outline",
      "suggestedFix": "Bind focus ring offset to space/1 (4px)"
    }
  ],
  "recommendations": [
    "Ensure documentation explicitly references the 4px baseline rhythm"
  ],
  "approvedSections": [
    "intent", "brand", "tokens", "foundations", "themes", "components", "motion"
  ],
  "revisionRequired": false
}`,
    user: `Critically audit this complete design system payload:
${typeof designSystemContext === 'string' ? designSystemContext : JSON.stringify(designSystemContext, null, 2).slice(0, 8000)}

Reply with ONLY the raw JSON object conforming to the schema above.`,
  }
}

