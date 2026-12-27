import {
  DiscountNotEditableError,
  DiscountNotFoundError,
  DiscountOverlapError,
  DiscountProductNotFoundError,
  type ITimedDiscountRepository,
  type TimedDiscountPatch,
} from '../../../domain'
import type { IUpdateDiscount } from '../../interfaces'
import type { ICatalogPrices } from '../../ports'
export default class UpdateDiscountUseCase implements IUpdateDiscount {
  constructor(
    private readonly discounts: ITimedDiscountRepository,
    private readonly prices: ICatalogPrices,
  ) {}
  async execute(id: string, command: TimedDiscountPatch) {
    const discount = await this.discounts.findById(id)
    if (!discount) throw new DiscountNotFoundError()
    discount.update(command, new Date())
    const props = discount.toProps()
    if (command.productIds) {
      const found = await this.prices.getPrices(props.productIds)
      if (found.length !== props.productIds.length) throw new DiscountProductNotFoundError()
    }
    if (await this.discounts.hasOverlap(props.productIds, props.startsAt, props.endsAt, id))
      throw new DiscountOverlapError()
    if (!(await this.discounts.update(discount))) throw new DiscountNotEditableError()
    return props
  }
}
