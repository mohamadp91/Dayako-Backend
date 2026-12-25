import { z } from 'zod'

import { MAX_VEHICLE_YEAR, MIN_VEHICLE_YEAR } from '@api/catalog/domain'
import { requiredText, slugSchema, uuidSchema } from '@common/validations'

const flag = z.boolean({ error: 'errors.validation.invalidType' })
const position = z
  .number({ error: 'errors.validation.invalidType' })
  .int('errors.validation.invalidType')
  .min(0, 'errors.validation.tooSmall')
  .max(9999, 'errors.validation.tooBig')
const year = z
  .number({ error: 'errors.validation.invalidType' })
  .int('errors.validation.invalidType')
  .min(MIN_VEHICLE_YEAR, 'errors.validation.tooSmall')
  .max(MAX_VEHICLE_YEAR, 'errors.validation.tooBig')

const notEmpty = (body: object) => Object.keys(body).length > 0

export const IdParamSchema = uuidSchema
export const SlugParamSchema = slugSchema(120)

const categoryShape = {
  slug: slugSchema(120),
  name: requiredText(120),
  parentId: uuidSchema.nullable(),
  position,
  isActive: flag,
}
export const CreateCategorySchema = z
  .object({ ...categoryShape, parentId: categoryShape.parentId.optional() })
  .partial({ position: true, isActive: true })
  .strict()
export type CreateCategoryBody = z.output<typeof CreateCategorySchema>
export const UpdateCategorySchema = z
  .object(categoryShape)
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdateCategoryBody = z.output<typeof UpdateCategorySchema>

const brandShape = { slug: slugSchema(120), name: requiredText(120), position, isActive: flag }
export const CreateBrandSchema = z
  .object(brandShape)
  .partial({ position: true, isActive: true })
  .strict()
export type CreateBrandBody = z.output<typeof CreateBrandSchema>
export const UpdateBrandSchema = z
  .object(brandShape)
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdateBrandBody = z.output<typeof UpdateBrandSchema>

const modelShape = {
  slug: slugSchema(120),
  name: requiredText(120),
  yearFrom: year,
  yearTo: year.nullable(),
  isActive: flag,
}
export const CreateVehicleModelSchema = z
  .object({ brandId: uuidSchema, ...modelShape })
  .partial({ yearTo: true, isActive: true })
  .strict()
export type CreateVehicleModelBody = z.output<typeof CreateVehicleModelSchema>
export const UpdateVehicleModelSchema = z
  .object(modelShape)
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdateVehicleModelBody = z.output<typeof UpdateVehicleModelSchema>
export const ListVehicleModelsQuerySchema = z.object({ brandId: uuidSchema }).strict()

export const PresignImageSchema = z
  .object({
    contentType: z.enum(['image/jpeg', 'image/png', 'image/webp'], {
      error: 'errors.validation.invalidFieldValue',
    }),
    sizeBytes: z
      .number({ error: 'errors.validation.invalidType' })
      .int('errors.validation.invalidType')
      .min(1, 'errors.validation.tooSmall'),
  })
  .strict()
export type PresignImageBody = z.output<typeof PresignImageSchema>
export const AttachImageSchema = z
  .object({ key: z.string({ error: 'errors.validation.invalidType' }).min(1).max(200) })
  .strict()
export type AttachImageBody = z.output<typeof AttachImageSchema>
