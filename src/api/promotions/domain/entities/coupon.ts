import { randomUUID } from 'node:crypto'

import { InvalidCouponError } from '../errors'
import {
  COUPON_CODE,
  type CouponProps,
  type DiscountType,
  MAX_AMOUNT,
  normalizeCouponCode,
} from '../value-objects'
export interface CouponInput {
  code: string
  title?: string | null
  type: DiscountType
  value: number
  maxDiscount?: number | null
  minOrderTotal?: number | null
  startsAt?: Date | null
  endsAt?: Date | null
  usageLimit?: number | null
  perUserLimit?: number
  isActive?: boolean
}
export type CouponPatch = Partial<Omit<CouponInput, 'code'>>
const whole = (value: number, min: number, max: number) =>
  Number.isInteger(value) && value >= min && value <= max
function assertValid(p: CouponProps) {
  const valid =
    COUPON_CODE.test(p.code) &&
    (p.type === 'percent' ? whole(p.value, 1, 100) : whole(p.value, 1, MAX_AMOUNT)) &&
    (p.maxDiscount === null || (p.type === 'percent' && whole(p.maxDiscount, 1, MAX_AMOUNT))) &&
    (p.minOrderTotal === null || whole(p.minOrderTotal, 1, MAX_AMOUNT)) &&
    (p.usageLimit === null || whole(p.usageLimit, 1, 1_000_000)) &&
    whole(p.perUserLimit, 1, 1000) &&
    (p.startsAt === null || p.endsAt === null || p.endsAt > p.startsAt)
  if (!valid) throw new InvalidCouponError()
}
export class Coupon {
  private constructor(private readonly props: CouponProps) {}
  static create(input: CouponInput, now = new Date()) {
    const props: CouponProps = {
      id: randomUUID(),
      code: normalizeCouponCode(input.code),
      title: input.title ?? null,
      type: input.type,
      value: input.value,
      maxDiscount: input.maxDiscount ?? null,
      minOrderTotal: input.minOrderTotal ?? null,
      startsAt: input.startsAt ?? null,
      endsAt: input.endsAt ?? null,
      usageLimit: input.usageLimit ?? null,
      perUserLimit: input.perUserLimit ?? 1,
      isActive: input.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    }
    assertValid(props)
    return new Coupon(props)
  }
  static restore(props: CouponProps) {
    return new Coupon({ ...props })
  }
  toProps() {
    return { ...this.props }
  }
  get id() {
    return this.props.id
  }
  update(patch: CouponPatch, now: Date) {
    const next = { ...this.props, ...patch, updatedAt: now }
    if (patch.type === 'amount' && patch.maxDiscount === undefined) next.maxDiscount = null
    assertValid(next)
    Object.assign(this.props, next)
  }
}
