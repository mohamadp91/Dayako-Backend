import {
  DiscountNotCancellableError,
  DiscountNotFoundError,
  type ITimedDiscountRepository,
  restoreChanges,
} from '../../../domain'
import type { ICancelDiscount } from '../../interfaces'
import type { ICatalogPrices } from '../../ports'
export default class CancelDiscountUseCase implements ICancelDiscount {
  constructor(
    private readonly discounts: ITimedDiscountRepository,
    private readonly prices: ICatalogPrices,
  ) {}
  async execute(id: string) {
    const discount = await this.discounts.findById(id)
    if (!discount) throw new DiscountNotFoundError()
    discount.assertCancellable()
    const props = discount.toProps()
    if (props.state === 'active') await this.prices.setPrices(restoreChanges(props.plan))
    if (!(await this.discounts.markCancelled(id, new Date())))
      throw new DiscountNotCancellableError()
    const saved = await this.discounts.findById(id)
    if (!saved) throw new DiscountNotFoundError()
    return saved.toProps()
  }
}
