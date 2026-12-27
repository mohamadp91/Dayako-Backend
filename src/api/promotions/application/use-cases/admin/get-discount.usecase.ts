import {
  DiscountNotFoundError,
  type ITimedDiscountRepository,
  type TimedDiscountProps,
} from '../../../domain'
import type { IGetDiscount } from '../../interfaces'
export default class GetDiscountUseCase implements IGetDiscount {
  constructor(private readonly discounts: ITimedDiscountRepository) {}
  async execute(id: string): Promise<TimedDiscountProps> {
    const discount = await this.discounts.findById(id)
    if (!discount) throw new DiscountNotFoundError()
    return discount.toProps()
  }
}
