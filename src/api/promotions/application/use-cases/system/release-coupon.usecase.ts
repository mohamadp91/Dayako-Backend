import type { IRedemptionRepository } from '../../../domain'
import type { IReleaseCoupon } from '../../interfaces'
export default class ReleaseCouponUseCase implements IReleaseCoupon {
  constructor(private readonly redemptions: IRedemptionRepository) {}
  execute(orderId: string): Promise<void> {
    return this.redemptions.release(orderId)
  }
}
