import { z } from 'zod'
import {
  AuditIssueSchema,
  AuditCategoryScoreSchema,
  DesignSystemAuditReportSchema,
  type DesignSystemAuditReport,
  buildDesignAuditorPrompt,
} from './design-auditor.prompt'

export {
  AuditIssueSchema,
  AuditCategoryScoreSchema,
  DesignSystemAuditReportSchema,
  type DesignSystemAuditReport,
  buildDesignAuditorPrompt,
}

export const FastValidationResultSchema = z.object({
  isValid: z.boolean(),
  issues: z.array(z.string()).default([]),
  suggestions: z.array(z.string()).default([]),
})

export type FastValidationResult = z.infer<typeof FastValidationResultSchema>

export function buildFastValidatorPrompt(generatedPayload: unknown, validationContext: string) {
  return {
    system: `You are a high-speed design system verification agent.
Review the generated design system artifact for consistency, token naming conventions, and contrast issues.
Return pure valid JSON matching FastValidationResultSchema.`,
    user: `Context: ${validationContext}
Payload: ${JSON.stringify(generatedPayload).substring(0, 4000)}`,
  }
}
