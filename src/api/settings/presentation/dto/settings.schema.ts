import { z } from 'zod'

const type = { error: 'errors.validation.invalidType' }

export const UpdateSettingsSchema = z
  .object({
    values: z.record(
      z.string().min(1, 'errors.validation.requiredField').max(80, 'errors.validation.tooBig'),
      z.union([z.number(type), z.boolean(type), z.null()], type),
    ),
  })
  .strict()
  .refine(
    (body) => {
      const count = Object.keys(body.values).length
      return count >= 1 && count <= 30
    },
    { message: 'errors.validation.invalidInput', path: ['values'] },
  )
export type UpdateSettingsBody = z.output<typeof UpdateSettingsSchema>

export const IntegrationParamSchema = z
  .string({ error: 'errors.validation.requiredField' })
  .min(1)
  .max(30)
export const TestIntegrationSchema = z
  .object({
    mobile: z
      .string(type)
      .trim()
      .regex(/^09\d{9}$/, 'errors.validation.invalidFormat'),
  })
  .partial()
  .strict()
export type TestIntegrationBody = z.output<typeof TestIntegrationSchema>
