import {
  CouponNotFoundError,
  type ICouponRepository,
  type IRedemptionRepository,
  type Paged,
  type RedemptionProps,
} from '../../../domain'
import type { IListRedemptions } from '../../interfaces'
export default class ListRedemptionsUseCase implements IListRedemptions {
  constructor(
    private readonly coupons: ICouponRepository,
    private readonly redemptions: IRedemptionRepository,
  ) {}
  async execute(
    couponId: string,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<RedemptionProps>> {
    if (!(await this.coupons.findById(couponId))) throw new CouponNotFoundError()
    return this.redemptions.list(couponId, paging)
  }
}
