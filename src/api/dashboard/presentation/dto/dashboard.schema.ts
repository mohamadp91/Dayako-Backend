import { z } from 'zod'

const day = z
  .string({ error: 'errors.validation.invalidType' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'errors.validation.invalidFormat')
  .refine(
    (value) => new Date(`${value}T00:00:00.000Z`).toISOString().startsWith(value),
    'errors.validation.invalidFormat',
  )
export const RangeQuerySchema = z.object({ from: day.optional(), to: day.optional() }).strict()
export type RangeQuery = z.output<typeof RangeQuerySchema>
