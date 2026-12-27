import { CouponNotFoundError, type ICouponRepository } from '../../../domain'
import type { IDeleteCoupon } from '../../interfaces'
export default class DeleteCouponUseCase implements IDeleteCoupon {
  constructor(private readonly coupons: ICouponRepository) {}
  async execute(id: string) {
    if (!(await this.coupons.delete(id))) throw new CouponNotFoundError()
  }
}
