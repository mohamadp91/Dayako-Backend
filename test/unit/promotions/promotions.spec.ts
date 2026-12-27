import { describe, expect, it } from '@jest/globals'

import {
  applyChanges,
  Coupon,
  type CouponProps,
  couponDiscount,
  evaluateCoupon,
  InvalidCouponError,
  InvalidDiscountError,
  normalizeCouponCode,
  planDiscount,
  restoreChanges,
  TimedDiscount,
} from '@api/promotions/domain'

const NOW = new Date('2026-06-01T12:00:00Z')
const HOUR = 60 * 60 * 1000

const coupon = (over: Partial<CouponProps> = {}): CouponProps => ({
  id: 'c1',
  code: 'SAVE10',
  title: null,
  type: 'percent',
  value: 10,
  maxDiscount: null,
  minOrderTotal: null,
  startsAt: null,
  endsAt: null,
  usageLimit: null,
  perUserLimit: 1,
  isActive: true,
  createdAt: NOW,
  updatedAt: NOW,
  ...over,
})
const fresh = { total: 0, byUser: 0 }

describe('Promotions: coupon codes and discounts', () => {
  it.each([
    ['save10', 'SAVE10'],
    ['  Save-10  ', 'SAVE-10'],
    ['تخفیف۱۰', 'تخفیف10'],
    ['۱۲۳abc', '123ABC'],
  ])('writes %s as %s', (raw, expected) => {
    expect(normalizeCouponCode(raw)).toBe(expected)
  })

  it('takes a percentage off the goods, rounded down, and never more than the goods cost', () => {
    expect(couponDiscount({ type: 'percent', value: 10, maxDiscount: null }, 199_999)).toBe(19_999)
    expect(couponDiscount({ type: 'percent', value: 100, maxDiscount: null }, 50_000)).toBe(50_000)
    expect(couponDiscount({ type: 'percent', value: 50, maxDiscount: 30_000 }, 200_000)).toBe(
      30_000,
    )
    expect(couponDiscount({ type: 'amount', value: 500_000, maxDiscount: null }, 200_000)).toBe(
      200_000,
    )
    expect(couponDiscount({ type: 'amount', value: 40_000, maxDiscount: null }, 200_000)).toBe(
      40_000,
    )
  })

  describe('evaluateCoupon', () => {
    it('accepts a good coupon', () => {
      expect(evaluateCoupon(coupon(), fresh, 200_000, NOW)).toEqual({
        kind: 'ok',
        discount: 20_000,
      })
    })

    it.each([
      ['an inactive coupon', coupon({ isActive: false }), fresh, 'inactive'],
      [
        'one that has not started',
        coupon({ startsAt: new Date(NOW.getTime() + HOUR) }),
        fresh,
        'not_started',
      ],
      ['one that has ended', coupon({ endsAt: new Date(NOW.getTime() - HOUR) }), fresh, 'expired'],
      ['one that ends right now', coupon({ endsAt: NOW }), fresh, 'expired'],
      [
        'one whose total limit is reached',
        coupon({ usageLimit: 3 }),
        { total: 3, byUser: 0 },
        'exhausted',
      ],
      [
        'one this customer used',
        coupon({ perUserLimit: 1 }),
        { total: 1, byUser: 1 },
        'already_used',
      ],
      ['a cart under the minimum', coupon({ minOrderTotal: 500_000 }), fresh, 'min_total'],
    ])('refuses %s', (_label, props, usage, reason) => {
      expect(evaluateCoupon(props, usage, 200_000, NOW)).toMatchObject({ kind: 'rejected', reason })
    })

    it('says what the minimum is', () => {
      expect(evaluateCoupon(coupon({ minOrderTotal: 500_000 }), fresh, 200_000, NOW)).toEqual({
        kind: 'rejected',
        reason: 'min_total',
        minOrderTotal: 500_000,
      })
    })

    it('lets a customer use a coupon more than once when the limit allows', () => {
      const props = coupon({ perUserLimit: 3 })
      expect(evaluateCoupon(props, { total: 2, byUser: 2 }, 200_000, NOW).kind).toBe('ok')
      expect(evaluateCoupon(props, { total: 3, byUser: 3 }, 200_000, NOW)).toMatchObject({
        reason: 'already_used',
      })
    })

    it('refuses a coupon that would take nothing off', () => {
      expect(evaluateCoupon(coupon({ value: 1 }), fresh, 50, NOW)).toMatchObject({
        reason: 'no_discount',
      })
    })

    it('checks the start and the end in a sensible order: the closed ones first', () => {
      expect(
        evaluateCoupon(
          coupon({ isActive: false, endsAt: new Date(NOW.getTime() - HOUR) }),
          fresh,
          200_000,
          NOW,
        ),
      ).toMatchObject({ reason: 'inactive' })
    })
  })

  describe('Coupon', () => {
    const base = { code: 'save10', type: 'percent' as const, value: 10 }

    it('writes the code in capitals and fills in the defaults', () => {
      expect(Coupon.create(base).toProps()).toMatchObject({
        code: 'SAVE10',
        perUserLimit: 1,
        isActive: true,
        maxDiscount: null,
      })
    })

    it.each([
      ['a code that is too short', { code: 'ab' }],
      ['a code with a space', { code: 'SAVE 10' }],
      ['a percentage above 100', { value: 101 }],
      ['a value of zero', { value: 0 }],
      ['a fractional value', { value: 10.5 }],
      ['a cap on an amount coupon', { type: 'amount' as const, value: 5000, maxDiscount: 1000 }],
      ['an end before the start', { startsAt: new Date(2026, 5, 2), endsAt: new Date(2026, 5, 1) }],
      ['a limit of zero', { usageLimit: 0 }],
      ['a per-customer limit of zero', { perUserLimit: 0 }],
    ])('refuses %s', (_label, extra) => {
      expect(() => Coupon.create({ ...base, ...extra })).toThrow(InvalidCouponError)
    })

    it('keeps the code when edited, and checks the edit as a whole', () => {
      const made = Coupon.create({ ...base, maxDiscount: 30_000 })
      expect(() => made.update({ type: 'amount', value: 5000 }, NOW)).not.toThrow()
      expect(made.toProps()).toMatchObject({ type: 'amount', maxDiscount: null, code: 'SAVE10' })
      expect(() => made.update({ value: 0 }, NOW)).toThrow(InvalidCouponError)
      expect(made.toProps().value).toBe(5000)
    })
  })
})

describe('Promotions: timed discounts', () => {
  const prices = [
    { id: 'a', price: 100_000, compareAtPrice: null },
    { id: 'b', price: 200_000, compareAtPrice: 250_000 },
    { id: 'c', price: 1, compareAtPrice: null },
    { id: 'd', price: 3, compareAtPrice: null },
  ]

  it('plans the products that really get cheaper, and leaves out the rest', () => {
    const plan = planDiscount(prices, 10)
    expect(plan.map((item) => item.productId)).toEqual(['a', 'b'])
    expect(plan[0]).toEqual({
      productId: 'a',
      originalPrice: 100_000,
      originalCompareAtPrice: null,
      discountedPrice: 90_000,
    })
    expect(plan[1]).toMatchObject({ originalCompareAtPrice: 250_000, discountedPrice: 180_000 })
    expect(planDiscount(prices, 90).map((item) => item.productId)).toContain('a')
  })

  it('shows the old price struck through, and gives every price back', () => {
    const plan = planDiscount(prices.slice(0, 2), 20)
    const apply = applyChanges(plan)
    expect(apply[1]).toEqual({
      productId: 'b',
      expectedPrice: 200_000,
      price: 160_000,
      compareAtPrice: 200_000,
    })
    const restore = restoreChanges(plan)
    expect(restore[1]).toEqual({
      productId: 'b',
      expectedPrice: 160_000,
      price: 200_000,
      compareAtPrice: 250_000,
    })
    expect(restore.map((change) => change.expectedPrice)).toEqual(
      apply.map((change) => change.price),
    )
  })

  describe('TimedDiscount', () => {
    const input = {
      title: 'شب یلدا',
      percent: 20,
      productIds: ['a', 'b'],
      startsAt: new Date(NOW.getTime() + HOUR),
      endsAt: new Date(NOW.getTime() + 2 * HOUR),
      createdBy: 'admin-1',
    }

    it('starts scheduled, without a plan', () => {
      expect(TimedDiscount.create(input, NOW).toProps()).toMatchObject({
        state: 'scheduled',
        plan: [],
        appliedAt: null,
      })
    })

    it.each([
      ['a percentage of zero', { percent: 0 }],
      ['a percentage above 90', { percent: 91 }],
      ['no products', { productIds: [] }],
      ['the same product twice', { productIds: ['a', 'a'] }],
      ['an end before the start', { endsAt: new Date(NOW.getTime() + 30 * 60_000) }],
      [
        'an end in the past',
        { startsAt: new Date(NOW.getTime() - 3 * HOUR), endsAt: new Date(NOW.getTime() - HOUR) },
      ],
    ])('refuses %s', (_label, extra) => {
      expect(() => TimedDiscount.create({ ...input, ...extra }, NOW)).toThrow(InvalidDiscountError)
    })

    it('can be started in the past, as long as it has not ended', () => {
      const started = TimedDiscount.create(
        { ...input, startsAt: new Date(NOW.getTime() - HOUR) },
        NOW,
      )
      expect(started.state).toBe('scheduled')
    })
  })
})
