import { Inject, Injectable } from '@nestjs/common'

import {
  type IQuoteCoupon,
  type IRedeemCoupon,
  type IReleaseCoupon,
  QUOTE_COUPON,
  REDEEM_COUPON,
  RELEASE_COUPON,
} from '@api/promotions/application'

import type { CouponQuote, ICouponService } from '../../application'

@Injectable()
export class PromotionsCouponAdapter implements ICouponService {
  constructor(
    @Inject(QUOTE_COUPON) private readonly quoteCoupon: IQuoteCoupon,
    @Inject(REDEEM_COUPON) private readonly redeemCoupon: IRedeemCoupon,
    @Inject(RELEASE_COUPON) private readonly releaseCoupon: IReleaseCoupon,
  ) {}
  quote(input: { code: string; userId: string; itemsTotal: number }): Promise<CouponQuote> {
    return this.quoteCoupon.execute(input)
  }
  redeem(input: {
    couponId: string
    userId: string
    orderId: string
    itemsTotal: number
    discount: number
  }): Promise<void> {
    return this.redeemCoupon.execute(input)
  }
  release(orderId: string): Promise<void> {
    return this.releaseCoupon.execute(orderId)
  }
}
