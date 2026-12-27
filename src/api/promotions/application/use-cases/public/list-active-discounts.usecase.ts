import type { ActiveDiscount, ITimedDiscountRepository } from '../../../domain'
import type { IListActiveDiscounts } from '../../interfaces'
export default class ListActiveDiscountsUseCase implements IListActiveDiscounts {
  constructor(private readonly discounts: ITimedDiscountRepository) {}
  execute(): Promise<ActiveDiscount[]> {
    return this.discounts.listActive()
  }
}
