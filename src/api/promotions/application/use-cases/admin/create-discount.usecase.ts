import {
  DiscountOverlapError,
  DiscountProductNotFoundError,
  type ITimedDiscountRepository,
  TimedDiscount,
  type TimedDiscountInput,
} from '../../../domain'
import type { ICreateDiscount } from '../../interfaces'
import type { ICatalogPrices } from '../../ports'
export default class CreateDiscountUseCase implements ICreateDiscount {
  constructor(
    private readonly discounts: ITimedDiscountRepository,
    private readonly prices: ICatalogPrices,
  ) {}
  async execute(command: TimedDiscountInput) {
    const discount = TimedDiscount.create(command)
    const found = await this.prices.getPrices(command.productIds)
    if (found.length !== new Set(command.productIds).size) throw new DiscountProductNotFoundError()
    if (await this.discounts.hasOverlap(command.productIds, command.startsAt, command.endsAt))
      throw new DiscountOverlapError()
    await this.discounts.create(discount)
    return discount.toProps()
  }
}
