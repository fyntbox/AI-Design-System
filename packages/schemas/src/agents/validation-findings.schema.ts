import { z } from 'zod'

export const ValidationSeveritySchema = z.enum(['CRITICAL', 'WARNING', 'INFO'])
export type ValidationSeverity = z.infer<typeof ValidationSeveritySchema>

export const ValidationLayerSchema = z.enum([
  'STRUCTURE',
  'ACCESSIBILITY',
  'TOKEN_RESOLUTION',
  'INTEGRATION',
])
export type ValidationLayer = z.infer<typeof ValidationLayerSchema>

export const ValidationIssueSchema = z.object({
  id: z.string(),
  layer: ValidationLayerSchema,
  severity: ValidationSeveritySchema,
  target: z.string(), // e.g. "color.status.danger" or "component.Button"
  message: z.string(),
  suggestedFix: z.string().optional(),
  autoFixable: z.boolean().default(false),
  details: z.record(z.unknown()).optional(),
})
export type ValidationIssue = z.infer<typeof ValidationIssueSchema>

export const ValidationReportSchema = z.object({
  reportId: z.string(),
  timestamp: z.string().default(() => new Date().toISOString()),
  passed: z.boolean(),
  score: z.number().min(0).max(100),
  totalIssues: z.number().int().nonnegative(),
  criticalCount: z.number().int().nonnegative(),
  warningCount: z.number().int().nonnegative(),
  infoCount: z.number().int().nonnegative(),
  issues: z.array(ValidationIssueSchema).default([]),
})
export type ValidationReport = z.infer<typeof ValidationReportSchema>

