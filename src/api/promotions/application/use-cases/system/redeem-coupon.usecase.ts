import { CouponNotUsableError, type IRedemptionRepository, type RedeemInput } from '../../../domain'
import type { IRedeemCoupon } from '../../interfaces'
export default class RedeemCouponUseCase implements IRedeemCoupon {
  constructor(private readonly redemptions: IRedemptionRepository) {}
  async execute(input: RedeemInput) {
    const result = await this.redemptions.redeem(input)
    if (result.kind === 'ok') return
    if (result.kind === 'released') throw new CouponNotUsableError('inactive')
    throw new CouponNotUsableError(result.reason, result.minOrderTotal)
  }
}
