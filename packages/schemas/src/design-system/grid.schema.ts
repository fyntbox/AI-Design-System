import { z } from 'zod'

export const GridBreakpointConfigSchema = z.object({
  breakpoint: z.string(), // e.g. "640px", "768px", "1024px", "1280px"
  columns: z.number().int().positive(),
  gutter: z.string(), // e.g. "16px", "24px"
  margin: z.string(), // e.g. "16px", "32px", "80px"
  maxWidth: z.string().optional(), // e.g. "1440px"
})
export type GridBreakpointConfig = z.infer<typeof GridBreakpointConfigSchema>

export const GridLayoutFoundationsSchema = z.object({
  breakpoints: z.record(z.string(), z.string()), // sm: 640px, md: 768px, etc.
  desktop: GridBreakpointConfigSchema,
  tablet: GridBreakpointConfigSchema,
  mobile: GridBreakpointConfigSchema,
})
export type GridLayoutFoundations = z.infer<typeof GridLayoutFoundationsSchema>

