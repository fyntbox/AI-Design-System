import { z } from 'zod'

export const ApiErrorDetailSchema = z.object({
  field: z.string().optional(),
  message: z.string(),
  code: z.string().optional(),
})
export type ApiErrorDetail = z.infer<typeof ApiErrorDetailSchema>

export const ApiErrorEnvelopeSchema = z.object({
  success: z.literal(false).default(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(ApiErrorDetailSchema).optional(),
    statusCode: z.number().int().default(500),
    requestId: z.string().optional(),
  }),
})
export type ApiErrorEnvelope = z.infer<typeof ApiErrorEnvelopeSchema>

export const ApiSuccessEnvelopeSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true).default(true),
    data: dataSchema,
    meta: z.record(z.unknown()).optional(),
  })

