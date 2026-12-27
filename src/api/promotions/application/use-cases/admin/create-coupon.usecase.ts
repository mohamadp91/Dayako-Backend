import {
  Coupon,
  type CouponInput,
  type CouponListItem,
  CouponNotFoundError,
  type ICouponRepository,
} from '../../../domain'
import type { ICreateCoupon } from '../../interfaces'
export default class CreateCouponUseCase implements ICreateCoupon {
  constructor(private readonly coupons: ICouponRepository) {}
  async execute(command: CouponInput): Promise<CouponListItem> {
    const coupon = Coupon.create(command)
    await this.coupons.save(coupon)
    const view = await this.coupons.getView(coupon.id)
    if (!view) throw new CouponNotFoundError()
    return view
  }
}
