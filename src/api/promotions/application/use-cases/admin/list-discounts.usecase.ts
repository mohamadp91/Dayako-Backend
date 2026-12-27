import type {
  DiscountFilter,
  ITimedDiscountRepository,
  Paged,
  TimedDiscountProps,
} from '../../../domain'
import type { IListDiscounts } from '../../interfaces'
export default class ListDiscountsUseCase implements IListDiscounts {
  constructor(private readonly discounts: ITimedDiscountRepository) {}
  async execute(
    filter: DiscountFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<TimedDiscountProps>> {
    const result = await this.discounts.list(filter, paging)
    return { ...result, items: result.items.map((item) => item.toProps()) }
  }
}
