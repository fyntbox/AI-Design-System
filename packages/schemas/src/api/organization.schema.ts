import { z } from 'zod'

export const OrganizationParamsSchema = z.object({
  orgId: z.string().min(1, 'Organization ID is required'),
  tenantId: z.string().optional(),
})
export type OrganizationParams = z.infer<typeof OrganizationParamsSchema>

export const ProjectParamsSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  orgId: z.string().optional(),
})
export type ProjectParams = z.infer<typeof ProjectParamsSchema>

