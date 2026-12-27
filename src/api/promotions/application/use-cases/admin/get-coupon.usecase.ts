import { type CouponListItem, CouponNotFoundError, type ICouponRepository } from '../../../domain'
import type { IGetCoupon } from '../../interfaces'
export default class GetCouponUseCase implements IGetCoupon {
  constructor(private readonly coupons: ICouponRepository) {}
  async execute(id: string): Promise<CouponListItem> {
    const view = await this.coupons.getView(id)
    if (!view) throw new CouponNotFoundError()
    return view
  }
}
