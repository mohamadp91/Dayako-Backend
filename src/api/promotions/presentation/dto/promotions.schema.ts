import { z } from 'zod'

import {
  DISCOUNT_STATES,
  DISCOUNT_TYPES,
  MAX_AMOUNT,
  MAX_DISCOUNT_PERCENT,
  MAX_DISCOUNT_PRODUCTS,
} from '@api/promotions/domain'
import { pageSizeSchema, requiredText, uuidSchema } from '@common/validations'

const fieldValue = { error: 'errors.validation.invalidFieldValue' },
  type = { error: 'errors.validation.invalidType' }
const integer = (min: number, max: number) =>
  z
    .number(type)
    .int('errors.validation.invalidType')
    .min(min, 'errors.validation.tooSmall')
    .max(max, 'errors.validation.tooBig')
const flag = z.boolean(type),
  page = z.coerce.number().int().min(1, 'errors.validation.invalidPageSize').default(1)
const notEmpty = (body: object) => Object.keys(body).length > 0
const instant = z.iso
  .datetime({ offset: true, error: 'errors.validation.invalidFormat' })
  .transform((value) => new Date(value))
export const IdParamSchema = uuidSchema
const couponShape = {
  code: z
    .string(type)
    .trim()
    .min(3, 'errors.validation.tooSmall')
    .max(30, 'errors.validation.tooBig'),
  title: requiredText(120).nullable(),
  type: z.enum(DISCOUNT_TYPES, fieldValue),
  value: integer(1, MAX_AMOUNT),
  maxDiscount: integer(1, MAX_AMOUNT).nullable(),
  minOrderTotal: integer(1, MAX_AMOUNT).nullable(),
  startsAt: instant.nullable(),
  endsAt: instant.nullable(),
  usageLimit: integer(1, 1_000_000).nullable(),
  perUserLimit: integer(1, 1000),
  isActive: flag,
}
export const CreateCouponSchema = z
  .object(couponShape)
  .partial({
    title: true,
    maxDiscount: true,
    minOrderTotal: true,
    startsAt: true,
    endsAt: true,
    usageLimit: true,
    perUserLimit: true,
    isActive: true,
  })
  .strict()
export type CreateCouponBody = z.output<typeof CreateCouponSchema>
const { code: _code, ...updatable } = couponShape
export const UpdateCouponSchema = z
  .object(updatable)
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdateCouponBody = z.output<typeof UpdateCouponSchema>
export const ListCouponsQuerySchema = z
  .object({
    page,
    pageSize: pageSizeSchema,
    q: z.string().trim().max(60, 'errors.validation.tooBig').optional(),
    isActive: z.stringbool(fieldValue).optional(),
  })
  .strict()
export type ListCouponsQuery = z.output<typeof ListCouponsQuerySchema>
export const PagingQuerySchema = z.object({ page, pageSize: pageSizeSchema }).strict()
export type PagingQuery = z.output<typeof PagingQuerySchema>
const discountShape = {
  title: requiredText(120),
  percent: integer(1, MAX_DISCOUNT_PERCENT),
  productIds: z
    .array(uuidSchema, type)
    .min(1, 'errors.validation.tooSmall')
    .max(MAX_DISCOUNT_PRODUCTS, 'errors.validation.tooBig'),
  startsAt: instant,
  endsAt: instant,
}
export const CreateDiscountSchema = z.object(discountShape).strict()
export type CreateDiscountBody = z.output<typeof CreateDiscountSchema>
export const UpdateDiscountSchema = z
  .object(discountShape)
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdateDiscountBody = z.output<typeof UpdateDiscountSchema>
export const ListDiscountsQuerySchema = z
  .object({ page, pageSize: pageSizeSchema, state: z.enum(DISCOUNT_STATES, fieldValue).optional() })
  .strict()
export type ListDiscountsQuery = z.output<typeof ListDiscountsQuerySchema>
