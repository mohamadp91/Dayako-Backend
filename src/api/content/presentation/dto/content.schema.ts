import { z } from 'zod'

import { BLOCK_KINDS, isSafeLink, MESSAGE_STATUSES, MESSAGE_TOPICS } from '@api/content/domain'
import {
  normalizeLetters,
  pageSizeSchema,
  requiredText,
  slugSchema,
  uuidSchema,
} from '@common/validations'

const fieldValue = { error: 'errors.validation.invalidFieldValue' }
const type = { error: 'errors.validation.invalidType' }
const flag = z.boolean(type)
const page = z.coerce.number().int().min(1, 'errors.validation.invalidPageSize').default(1)
const notEmpty = (body: object) => Object.keys(body).length > 0
const integer = (min: number, max: number) =>
  z
    .number(type)
    .int('errors.validation.invalidType')
    .min(min, 'errors.validation.tooSmall')
    .max(max, 'errors.validation.tooBig')
const longText = (max: number) =>
  z
    .string(type)
    .trim()
    .min(1, 'errors.validation.requiredField')
    .max(max, 'errors.validation.tooBig')
    .transform(normalizeLetters)
const instant = z.iso
  .datetime({ offset: true, error: 'errors.validation.invalidFormat' })
  .transform((value) => new Date(value))
export const IdParamSchema = uuidSchema
export const SlugParamSchema = slugSchema(80)
const link = z
  .string(type)
  .trim()
  .max(300, 'errors.validation.tooBig')
  .refine(isSafeLink, 'errors.validation.invalidFormat')
const blockShape = {
  title: requiredText(200).nullable(),
  body: longText(2000).nullable(),
  linkUrl: link.nullable(),
  linkLabel: requiredText(60).nullable(),
  imageKey: z.string(type).min(1, 'errors.validation.requiredField').max(200).nullable(),
  position: integer(0, 9999),
  isActive: flag,
  startsAt: instant.nullable(),
  endsAt: instant.nullable(),
}
export const CreateBlockSchema = z
  .object({ kind: z.enum(BLOCK_KINDS, fieldValue), ...blockShape })
  .partial({
    title: true,
    body: true,
    linkUrl: true,
    linkLabel: true,
    imageKey: true,
    position: true,
    isActive: true,
    startsAt: true,
    endsAt: true,
  })
  .strict()
export type CreateBlockBody = z.output<typeof CreateBlockSchema>
export const UpdateBlockSchema = z
  .object(blockShape)
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdateBlockBody = z.output<typeof UpdateBlockSchema>
export const ListBlocksQuerySchema = z
  .object({ kind: z.enum(BLOCK_KINDS, fieldValue).optional() })
  .strict()
export type ListBlocksQuery = z.output<typeof ListBlocksQuerySchema>
export const PresignImageSchema = z
  .object({
    contentType: z.enum(['image/jpeg', 'image/png', 'image/webp'], fieldValue),
    sizeBytes: z
      .number(type)
      .int('errors.validation.invalidType')
      .min(1, 'errors.validation.tooSmall'),
  })
  .strict()
export type PresignImageBody = z.output<typeof PresignImageSchema>
const pageShape = {
  slug: slugSchema(80),
  title: requiredText(200),
  body: longText(50_000),
  metaDescription: requiredText(300).nullable(),
  isPublished: flag,
}
export const CreatePageSchema = z
  .object(pageShape)
  .partial({ metaDescription: true, isPublished: true })
  .strict()
export type CreatePageBody = z.output<typeof CreatePageSchema>
const { slug: _slug, ...updatablePage } = pageShape
export const UpdatePageSchema = z
  .object(updatablePage)
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdatePageBody = z.output<typeof UpdatePageSchema>
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'
const toLatinDigits = (value: string): string =>
  value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const p = PERSIAN_DIGITS.indexOf(digit)
    return String(p >= 0 ? p : ARABIC_DIGITS.indexOf(digit))
  })
const mobile = z
  .string(type)
  .trim()
  .transform(toLatinDigits)
  .pipe(z.string().regex(/^09\d{9}$/, 'errors.validation.invalidFormat'))
const orderCode = z
  .string(type)
  .trim()
  .transform((value) => toLatinDigits(value).toUpperCase())
  .pipe(z.string().regex(/^[A-Z0-9]{1,8}-\d{1,9}$/, 'errors.validation.invalidFormat'))
export const SubmitMessageSchema = z
  .object({
    name: requiredText(80),
    mobile: mobile.nullable(),
    email: z.email({ error: 'errors.validation.invalidFormat' }).max(160).nullable(),
    topic: z.enum(MESSAGE_TOPICS, fieldValue),
    orderCode: orderCode.nullable(),
    message: z
      .string(type)
      .trim()
      .min(10, 'errors.validation.tooSmall')
      .max(2000, 'errors.validation.tooBig')
      .transform(normalizeLetters),
    website: z.string(type).max(200).optional(),
  })
  .partial({ mobile: true, email: true, orderCode: true, topic: true })
  .strict()
  .refine((body) => Boolean(body.mobile) || Boolean(body.email), {
    message: 'errors.validation.invalidInput',
    path: ['mobile'],
  })
export type SubmitMessageBody = z.output<typeof SubmitMessageSchema>
export const ListMessagesQuerySchema = z
  .object({
    page,
    pageSize: pageSizeSchema,
    status: z.enum(MESSAGE_STATUSES, fieldValue).optional(),
    topic: z.enum(MESSAGE_TOPICS, fieldValue).optional(),
    q: z.string().trim().max(60, 'errors.validation.tooBig').optional(),
  })
  .strict()
export type ListMessagesQuery = z.output<typeof ListMessagesQuerySchema>
export const UpdateMessageSchema = z
  .object({ status: z.enum(MESSAGE_STATUSES, fieldValue), adminNote: longText(500).nullable() })
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdateMessageBody = z.output<typeof UpdateMessageSchema>
