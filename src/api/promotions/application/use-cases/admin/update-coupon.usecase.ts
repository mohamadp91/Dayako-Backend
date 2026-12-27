import {
  type CouponListItem,
  CouponNotFoundError,
  type CouponPatch,
  type ICouponRepository,
} from '../../../domain'
import type { IUpdateCoupon } from '../../interfaces'
export default class UpdateCouponUseCase implements IUpdateCoupon {
  constructor(private readonly coupons: ICouponRepository) {}
  async execute(id: string, command: CouponPatch): Promise<CouponListItem> {
    const coupon = await this.coupons.findById(id)
    if (!coupon) throw new CouponNotFoundError()
    coupon.update(command, new Date())
    await this.coupons.save(coupon)
    const view = await this.coupons.getView(id)
    if (!view) throw new CouponNotFoundError()
    return view
  }
}
