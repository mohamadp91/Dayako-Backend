import {
  InvalidPriceError,
  type IProductRepository,
  MAX_PRICE,
  type PriceUpdate,
} from '../../../domain'
import type { ISetProductPrices } from '../../interfaces'

export default class SetProductPricesUseCase implements ISetProductPrices {
  constructor(private readonly products: IProductRepository) {}
  execute(changes: PriceUpdate[]): Promise<string[]> {
    for (const change of changes) {
      const valid =
        Number.isInteger(change.price) &&
        change.price >= 1 &&
        change.price <= MAX_PRICE &&
        (change.compareAtPrice === null || change.compareAtPrice > change.price)
      if (!valid) throw new InvalidPriceError()
    }
    return this.products.setPrices(changes)
  }
}
