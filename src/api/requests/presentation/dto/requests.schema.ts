import { z } from 'zod'

import { REQUEST_STATUSES, STAFF_STATUSES } from '@api/requests/domain'
import {
  normalizeLetters,
  pageSizeSchema,
  requiredText,
  slugSchema,
  uuidSchema,
} from '@common/validations'

const fieldValue = { error: 'errors.validation.invalidFieldValue' }
const type = { error: 'errors.validation.invalidType' }

const page = z.coerce.number().int().min(1, 'errors.validation.invalidPageSize').default(1)

/** Free text of more than one line. The letters are written one way, like every other text. */
const longText = (min: number, max: number) =>
  z
    .string(type)
    .trim()
    .min(min, 'errors.validation.tooSmall')
    .max(max, 'errors.validation.tooBig')
    .transform(normalizeLetters)

export const IdParamSchema = uuidSchema

export const PagingQuerySchema = z.object({ page, pageSize: pageSizeSchema }).strict()
export type PagingQuery = z.output<typeof PagingQuerySchema>

// ---------- the customer ----------

// Text only: any other field, a photo for example, is refused.
export const SubmitRequestSchema = z
  .object({
    title: requiredText(150),
    description: longText(10, 2000),
    partNumber: requiredText(80).nullable(),
    vehicle: requiredText(120).nullable(),
    quantity: z
      .number(type)
      .int('errors.validation.invalidType')
      .min(1, 'errors.validation.tooSmall')
      .max(100, 'errors.validation.tooBig'),
  })
  .partial({ partNumber: true, vehicle: true, quantity: true })
  .strict()
export type SubmitRequestBody = z.output<typeof SubmitRequestSchema>

export const ReplySchema = z.object({ body: longText(1, 1000) }).strict()
export type ReplyBody = z.output<typeof ReplySchema>

// ---------- the team ----------

export const ListRequestsQuerySchema = z
  .object({
    page,
    pageSize: pageSizeSchema,
    status: z.enum(REQUEST_STATUSES, fieldValue).optional(),
    awaitingStaff: z.stringbool(fieldValue).optional(),
    q: z.string().trim().max(60, 'errors.validation.tooBig').optional(),
  })
  .strict()
export type ListRequestsQuery = z.output<typeof ListRequestsQuerySchema>

export const StaffReplySchema = z
  .object({ body: longText(1, 1000), internal: z.boolean(type) })
  .partial({ internal: true })
  .strict()
export type StaffReplyBody = z.output<typeof StaffReplySchema>

// "Cancelled" is the customer's own choice: the team cannot set it.
export const ChangeStatusSchema = z.object({ status: z.enum(STAFF_STATUSES, fieldValue) }).strict()
export type ChangeStatusBody = z.output<typeof ChangeStatusSchema>

export const ProductDraftSchema = z
  .object({
    slug: slugSchema(160),
    sku: z
      .string({ error: 'errors.validation.requiredField' })
      .trim()
      .max(64, 'errors.validation.tooBig')
      .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, 'errors.validation.invalidFormat'),
    name: requiredText(200),
    categoryId: uuidSchema,
    price: z
      .number(type)
      .int('errors.validation.invalidType')
      .min(1, 'errors.validation.tooSmall')
      .max(2_000_000_000, 'errors.validation.tooBig'),
    description: longText(1, 5000).nullable(),
    partNumber: requiredText(64).nullable(),
    brandId: uuidSchema.nullable(),
  })
  .partial({ description: true, partNumber: true, brandId: true })
  .strict()
export type ProductDraftBody = z.output<typeof ProductDraftSchema>
