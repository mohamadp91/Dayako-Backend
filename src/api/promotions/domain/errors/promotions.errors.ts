import { ConflictError, NotFoundError, ValidationError } from '@common/errors/app-error'

import type { CouponRejection } from '../value-objects'
export class CouponNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.promotions.couponNotFound', code: 'PROMOTIONS_COUPON_NOT_FOUND' })
  }
}
const reasons: Record<CouponRejection, { key: string; code: string }> = {
  inactive: { key: 'couponInactive', code: 'PROMOTIONS_COUPON_INACTIVE' },
  not_started: { key: 'couponNotStarted', code: 'PROMOTIONS_COUPON_NOT_STARTED' },
  expired: { key: 'couponExpired', code: 'PROMOTIONS_COUPON_EXPIRED' },
  exhausted: { key: 'couponExhausted', code: 'PROMOTIONS_COUPON_EXHAUSTED' },
  already_used: { key: 'couponAlreadyUsed', code: 'PROMOTIONS_COUPON_ALREADY_USED' },
  min_total: { key: 'couponMinTotal', code: 'PROMOTIONS_COUPON_MIN_TOTAL' },
  no_discount: { key: 'couponNoDiscount', code: 'PROMOTIONS_COUPON_NO_DISCOUNT' },
}
export class CouponNotUsableError extends ConflictError {
  constructor(reason: CouponRejection, minOrderTotal?: number) {
    super({
      message: `errors.promotions.${reasons[reason].key}`,
      code: reasons[reason].code,
      details: minOrderTotal === undefined ? undefined : { minOrderTotal },
    })
  }
}
export class InvalidCouponError extends ValidationError {
  constructor() {
    super({ message: 'errors.promotions.invalidCoupon', code: 'PROMOTIONS_INVALID_COUPON' })
  }
}
export class InvalidDiscountError extends ValidationError {
  constructor() {
    super({ message: 'errors.promotions.invalidDiscount', code: 'PROMOTIONS_INVALID_DISCOUNT' })
  }
}
export class DiscountNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.promotions.discountNotFound', code: 'PROMOTIONS_DISCOUNT_NOT_FOUND' })
  }
}
export class DiscountNotEditableError extends ConflictError {
  constructor() {
    super({
      message: 'errors.promotions.discountNotEditable',
      code: 'PROMOTIONS_DISCOUNT_NOT_EDITABLE',
    })
  }
}
export class DiscountNotCancellableError extends ConflictError {
  constructor() {
    super({
      message: 'errors.promotions.discountNotCancellable',
      code: 'PROMOTIONS_DISCOUNT_NOT_CANCELLABLE',
    })
  }
}
export class DiscountOverlapError extends ConflictError {
  constructor() {
    super({ message: 'errors.promotions.discountOverlap', code: 'PROMOTIONS_DISCOUNT_OVERLAP' })
  }
}
export class DiscountProductNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.promotions.productNotFound', code: 'PROMOTIONS_PRODUCT_NOT_FOUND' })
  }
}
