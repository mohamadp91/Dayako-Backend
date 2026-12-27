import { z } from 'zod'

import { MAX_REVIEW_PHOTOS, REVIEW_SORTS, REVIEW_STATUSES } from '@api/reviews/domain'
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
const notEmpty = (body: object) => Object.keys(body).length > 0
const rating = z
  .number(type)
  .int('errors.validation.invalidType')
  .min(1, 'errors.validation.tooSmall')
  .max(5, 'errors.validation.tooBig')
const longText = (max: number) =>
  z
    .string(type)
    .trim()
    .min(1, 'errors.validation.requiredField')
    .max(max, 'errors.validation.tooBig')
    .transform(normalizeLetters)
const photoKeys = z
  .array(z.string(type).min(1).max(200, 'errors.validation.tooBig'), type)
  .max(MAX_REVIEW_PHOTOS, 'errors.validation.tooBig')
export const IdParamSchema = uuidSchema
export const SlugParamSchema = slugSchema(160)
export const ProductReviewsQuerySchema = z
  .object({
    page,
    pageSize: pageSizeSchema,
    rating: z.coerce.number(type).int().min(1).max(5).optional(),
    sort: z.enum(REVIEW_SORTS, fieldValue).default('newest'),
  })
  .strict()
export type ProductReviewsQuery = z.output<typeof ProductReviewsQuerySchema>
export const PagingQuerySchema = z.object({ page, pageSize: pageSizeSchema }).strict()
export type PagingQuery = z.output<typeof PagingQuerySchema>
export const SubmitReviewSchema = z
  .object({
    orderItemId: uuidSchema,
    rating,
    title: requiredText(120).nullable(),
    body: longText(2000).nullable(),
    photoKeys,
  })
  .partial({ title: true, body: true, photoKeys: true })
  .strict()
export type SubmitReviewBody = z.output<typeof SubmitReviewSchema>
export const UpdateReviewSchema = z
  .object({
    rating,
    title: requiredText(120).nullable(),
    body: longText(2000).nullable(),
    photoKeys,
  })
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdateReviewBody = z.output<typeof UpdateReviewSchema>
export const PresignPhotoSchema = z
  .object({
    contentType: z.enum(['image/jpeg', 'image/png', 'image/webp'], fieldValue),
    sizeBytes: z
      .number(type)
      .int('errors.validation.invalidType')
      .min(1, 'errors.validation.tooSmall'),
  })
  .strict()
export type PresignPhotoBody = z.output<typeof PresignPhotoSchema>
export const ReportSchema = z.object({ reason: requiredText(200) }).strict()
export type ReportBody = z.output<typeof ReportSchema>
export const ListAdminReviewsQuerySchema = z
  .object({
    page,
    pageSize: pageSizeSchema,
    status: z.enum(REVIEW_STATUSES, fieldValue).optional(),
    reported: z.stringbool(fieldValue).optional(),
    productId: uuidSchema.optional(),
  })
  .strict()
export type ListAdminReviewsQuery = z.output<typeof ListAdminReviewsQuerySchema>
export const RejectSchema = z.object({ reason: requiredText(200) }).strict()
export type RejectBody = z.output<typeof RejectSchema>
export const ReplySchema = z.object({ body: longText(1000) }).strict()
export type ReplyBody = z.output<typeof ReplySchema>
