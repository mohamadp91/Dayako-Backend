import { z } from 'zod'

import { TRANSACTION_STATUSES } from '@api/payments/domain'
import { pageSizeSchema, requiredText, uuidSchema } from '@common/validations'

const fieldValue = { error: 'errors.validation.invalidFieldValue' },
  DAY_MS = 24 * 60 * 60 * 1000
const page = z.coerce.number().int().min(1, 'errors.validation.invalidPageSize').default(1)
export const IdParamSchema = uuidSchema
const reference = z
  .string({ error: 'errors.validation.invalidType' })
  .trim()
  .min(1, 'errors.validation.requiredField')
  .max(120, 'errors.validation.tooBig')
const optionalWord = z.string().trim().max(40, 'errors.validation.tooBig').optional()
export const CallbackQuerySchema = z
  .object({
    authority: reference.optional(),
    Authority: reference.optional(),
    status: optionalWord,
    Status: optionalWord,
  })
  .refine((query) => (query.authority ?? query.Authority) !== undefined, {
    message: 'errors.validation.requiredField',
    path: ['authority'],
  })
  .transform((query) => ({
    authority: (query.authority ?? query.Authority) as string,
    status: query.status ?? query.Status,
  }))
export type CallbackQuery = z.output<typeof CallbackQuerySchema>
export const isCancelled = (status: string | undefined) =>
  status !== undefined && ['NOK', 'CANCELLED', 'CANCELED', 'FAILED'].includes(status.toUpperCase())
export const ListTransactionsQuerySchema = z
  .object({
    page,
    pageSize: pageSizeSchema,
    status: z.enum(TRANSACTION_STATUSES, fieldValue).optional(),
    refundRequired: z.stringbool(fieldValue).optional(),
    orderId: uuidSchema.optional(),
  })
  .strict()
export type ListTransactionsQuery = z.output<typeof ListTransactionsQuerySchema>
export const RefundSchema = z.object({ note: requiredText(200) }).strict()
export type RefundBody = z.output<typeof RefundSchema>
const day = z
  .string({ error: 'errors.validation.requiredField' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'errors.validation.invalidFormat')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`)
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
  }, 'errors.validation.invalidFormat')
interface Range {
  from: string
  to: string
}
const withRangeChecks = <S extends z.ZodType<Range, unknown>>(schema: S): S =>
  schema
    .refine((range) => range.to >= range.from, {
      message: 'errors.validation.invalidInput',
      path: ['to'],
    })
    .refine((range) => (Date.parse(range.to) - Date.parse(range.from)) / DAY_MS <= 365, {
      message: 'errors.validation.invalidInput',
      path: ['to'],
    }) as S
export const RangeQuerySchema = withRangeChecks(z.object({ from: day, to: day }).strict())
export type RangeQuery = z.output<typeof RangeQuerySchema>
export const CreateSettlementSchema = withRangeChecks(
  z
    .object({ from: day, to: day, note: requiredText(300).nullable() })
    .partial({ note: true })
    .strict(),
)
export type CreateSettlementBody = z.output<typeof CreateSettlementSchema>
export const ListSettlementsQuerySchema = z.object({ page, pageSize: pageSizeSchema }).strict()
export type ListSettlementsQuery = z.output<typeof ListSettlementsQuerySchema>
export const PaySettlementSchema = z.object({ reference: requiredText(100) }).strict()
export type PaySettlementBody = z.output<typeof PaySettlementSchema>
