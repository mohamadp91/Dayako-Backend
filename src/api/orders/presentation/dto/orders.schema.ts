import { z } from 'zod'

import {
  MAX_ITEM_QUANTITY,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from '@api/orders/domain'
import { pageSizeSchema, requiredText, uuidSchema } from '@common/validations'

const quantity = z
  .number({ error: 'errors.validation.invalidType' })
  .int('errors.validation.invalidType')
  .min(1, 'errors.validation.tooSmall')
  .max(MAX_ITEM_QUANTITY, 'errors.validation.tooBig')
const page = z.coerce.number().int().min(1, 'errors.validation.invalidPageSize').default(1)
export const IdParamSchema = uuidSchema
export const IdempotencyKeySchema = z
  .string({ error: 'errors.validation.requiredField' })
  .trim()
  .min(8, 'errors.validation.tooSmall')
  .max(80, 'errors.validation.tooBig')
  .regex(/^[A-Za-z0-9._:-]+$/, 'errors.validation.invalidFormat')
export const AddCartItemSchema = z
  .object({ productId: uuidSchema, quantity })
  .partial({ quantity: true })
  .strict()
export type AddCartItemBody = z.output<typeof AddCartItemSchema>
export const SetCartItemSchema = z.object({ quantity }).strict()
export type SetCartItemBody = z.output<typeof SetCartItemSchema>
const couponCode = z
  .string({ error: 'errors.validation.invalidType' })
  .trim()
  .min(1, 'errors.validation.requiredField')
  .max(40, 'errors.validation.tooBig')

export const PlaceOrderSchema = z
  .object({
    addressId: uuidSchema,
    paymentMethod: z.enum(PAYMENT_METHODS, { error: 'errors.validation.invalidFieldValue' }),
    note: requiredText(300).nullable(),
    couponCode: couponCode.nullable(),
  })
  .partial({ note: true, couponCode: true })
  .strict()
export type PlaceOrderBody = z.output<typeof PlaceOrderSchema>
export const PreviewCouponSchema = z.object({ code: couponCode }).strict()
export type PreviewCouponBody = z.output<typeof PreviewCouponSchema>
export const ListMyOrdersQuerySchema = z.object({ page, pageSize: pageSizeSchema }).strict()
export type ListMyOrdersQuery = z.output<typeof ListMyOrdersQuerySchema>
export const ListAdminOrdersQuerySchema = z
  .object({
    page,
    pageSize: pageSizeSchema,
    status: z.enum(ORDER_STATUSES).optional(),
    paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
    paymentMethod: z.enum(PAYMENT_METHODS).optional(),
    q: z.string().trim().max(60).optional(),
  })
  .strict()
export type ListAdminOrdersQuery = z.output<typeof ListAdminOrdersQuerySchema>
export const ShipOrderSchema = z
  .object({ courierId: uuidSchema, trackingCode: z.string().trim().min(3).max(80) })
  .strict()
export type ShipOrderBody = z.output<typeof ShipOrderSchema>
export const CancelOrderSchema = z.object({ reason: requiredText(200) }).strict()
export type CancelOrderBody = z.output<typeof CancelOrderSchema>
