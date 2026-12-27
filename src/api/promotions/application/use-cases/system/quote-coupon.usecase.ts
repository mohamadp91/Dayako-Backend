import {
  CouponNotFoundError,
  CouponNotUsableError,
  type CouponQuote,
  evaluateCoupon,
  type ICouponRepository,
  normalizeCouponCode,
} from '../../../domain'
import type { IQuoteCoupon } from '../../interfaces'
export default class QuoteCouponUseCase implements IQuoteCoupon {
  constructor(private readonly coupons: ICouponRepository) {}
  async execute(input: { code: string; userId: string; itemsTotal: number }): Promise<CouponQuote> {
    const coupon = await this.coupons.findByCode(normalizeCouponCode(input.code))
    if (!coupon) throw new CouponNotFoundError()
    const props = coupon.toProps()
    const usage = await this.coupons.usage(props.id, input.userId)
    const verdict = evaluateCoupon(props, usage, input.itemsTotal, new Date())
    if (verdict.kind === 'rejected')
      throw new CouponNotUsableError(verdict.reason, verdict.minOrderTotal)
    return { couponId: props.id, code: props.code, discount: verdict.discount }
  }
}
