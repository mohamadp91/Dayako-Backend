import type { CouponFilter, CouponListItem, ICouponRepository, Paged } from '../../../domain'
import type { IListCoupons } from '../../interfaces'
export default class ListCouponsUseCase implements IListCoupons {
  constructor(private readonly coupons: ICouponRepository) {}
  execute(
    filter: CouponFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<CouponListItem>> {
    return this.coupons.list(filter, paging)
  }
}
