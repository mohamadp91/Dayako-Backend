export const DISCOUNT_TYPES = ['percent', 'amount'] as const
export type DiscountType = (typeof DISCOUNT_TYPES)[number]
export const DISCOUNT_STATES = ['scheduled', 'active', 'ended', 'cancelled'] as const
export type DiscountState = (typeof DISCOUNT_STATES)[number]
export const MAX_AMOUNT = 2_000_000_000
export const MAX_DISCOUNT_PERCENT = 90
export const MAX_DISCOUNT_PRODUCTS = 500
export interface CouponProps {
  id: string
  code: string
  title: string | null
  type: DiscountType
  value: number
  maxDiscount: number | null
  minOrderTotal: number | null
  startsAt: Date | null
  endsAt: Date | null
  usageLimit: number | null
  perUserLimit: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
export interface CouponListItem extends CouponProps {
  usedCount: number
}
export interface CouponUsage {
  total: number
  byUser: number
}
export type CouponRejection =
  | 'inactive'
  | 'not_started'
  | 'expired'
  | 'exhausted'
  | 'already_used'
  | 'min_total'
  | 'no_discount'
export type CouponVerdict =
  | { kind: 'ok'; discount: number }
  | { kind: 'rejected'; reason: CouponRejection; minOrderTotal?: number }
export interface CouponQuote {
  couponId: string
  code: string
  discount: number
}
export interface RedeemInput {
  couponId: string
  userId: string
  orderId: string
  itemsTotal: number
  discount: number
}
export type RedeemResult =
  { kind: 'ok' } | { kind: 'released' } | Extract<CouponVerdict, { kind: 'rejected' }>
export interface RedemptionProps {
  id: string
  couponId: string
  userId: string
  orderId: string
  discountAmount: number
  createdAt: Date
  releasedAt: Date | null
}
export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
export interface CouponFilter {
  q?: string
  isActive?: boolean
}
export interface ProductPrice {
  id: string
  price: number
  compareAtPrice: number | null
}
export interface PriceUpdate {
  productId: string
  expectedPrice: number
  price: number
  compareAtPrice: number | null
}
export interface DiscountPlanItem {
  productId: string
  originalPrice: number
  originalCompareAtPrice: number | null
  discountedPrice: number
}
export interface TimedDiscountProps {
  id: string
  title: string
  percent: number
  productIds: string[]
  startsAt: Date
  endsAt: Date
  state: DiscountState
  plan: DiscountPlanItem[]
  appliedAt: Date | null
  createdBy: string
  createdAt: Date
  updatedAt: Date
}
export interface DiscountFilter {
  state?: DiscountState
}
export interface ActiveDiscount {
  id: string
  title: string
  percent: number
  endsAt: Date
}
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹',
  AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
export function normalizeCouponCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[۰-۹٠-٩]/g, (digit) => {
      const persian = FA_DIGITS.indexOf(digit)
      return String(persian >= 0 ? persian : AR_DIGITS.indexOf(digit))
    })
}
export const COUPON_CODE = /^[A-Z0-9_-]{3,30}$/
export function couponDiscount(
  coupon: Pick<CouponProps, 'type' | 'value' | 'maxDiscount'>,
  itemsTotal: number,
): number {
  const raw =
    coupon.type === 'percent' ? Math.floor((itemsTotal * coupon.value) / 100) : coupon.value
  const capped = coupon.maxDiscount === null ? raw : Math.min(raw, coupon.maxDiscount)
  return Math.max(0, Math.min(capped, itemsTotal))
}
export function evaluateCoupon(
  coupon: CouponProps,
  usage: CouponUsage,
  itemsTotal: number,
  now: Date,
): CouponVerdict {
  if (!coupon.isActive) return { kind: 'rejected', reason: 'inactive' }
  if (coupon.startsAt && coupon.startsAt > now) return { kind: 'rejected', reason: 'not_started' }
  if (coupon.endsAt && coupon.endsAt <= now) return { kind: 'rejected', reason: 'expired' }
  if (coupon.minOrderTotal !== null && itemsTotal < coupon.minOrderTotal)
    return { kind: 'rejected', reason: 'min_total', minOrderTotal: coupon.minOrderTotal }
  if (coupon.usageLimit !== null && usage.total >= coupon.usageLimit)
    return { kind: 'rejected', reason: 'exhausted' }
  if (usage.byUser >= coupon.perUserLimit) return { kind: 'rejected', reason: 'already_used' }
  const discount = couponDiscount(coupon, itemsTotal)
  return discount < 1 ? { kind: 'rejected', reason: 'no_discount' } : { kind: 'ok', discount }
}
export function planDiscount(prices: ProductPrice[], percent: number): DiscountPlanItem[] {
  const plan: DiscountPlanItem[] = []
  for (const item of prices) {
    const discountedPrice = Math.round((item.price * (100 - percent)) / 100)
    if (discountedPrice < 1 || discountedPrice >= item.price) continue
    plan.push({
      productId: item.id,
      originalPrice: item.price,
      originalCompareAtPrice: item.compareAtPrice,
      discountedPrice,
    })
  }
  return plan
}
export const applyChanges = (plan: DiscountPlanItem[]): PriceUpdate[] =>
  plan.map((item) => ({
    productId: item.productId,
    expectedPrice: item.originalPrice,
    price: item.discountedPrice,
    compareAtPrice: item.originalPrice,
  }))
export const restoreChanges = (plan: DiscountPlanItem[]): PriceUpdate[] =>
  plan.map((item) => ({
    productId: item.productId,
    expectedPrice: item.discountedPrice,
    price: item.originalPrice,
    compareAtPrice: item.originalCompareAtPrice,
  }))
