import { z } from 'zod'

import { requiredText, uuidSchema } from '@common/validations'

import { TRACKING_PLACEHOLDER } from '../../domain'

const template = z
  .string({ error: 'errors.validation.invalidType' })
  .trim()
  .max(300, 'errors.validation.tooBig')
  .refine(
    (value) => value.startsWith('https://') && value.includes(TRACKING_PLACEHOLDER),
    'errors.validation.invalidFormat',
  )
const courierShape = {
  name: requiredText(80),
  trackingUrlTemplate: template.nullable(),
  isActive: z.boolean({ error: 'errors.validation.invalidType' }),
}
export const IdParamSchema = uuidSchema
export const CreateCourierSchema = z
  .object(courierShape)
  .partial({ trackingUrlTemplate: true, isActive: true })
  .strict()
export type CreateCourierBody = z.output<typeof CreateCourierSchema>
export const UpdateCourierSchema = z
  .object(courierShape)
  .partial()
  .strict()
  .refine((body) => Object.keys(body).length > 0, 'errors.validation.invalidInput')
export type UpdateCourierBody = z.output<typeof UpdateCourierSchema>
