import { InvalidPriceError, type IProductRepository, type PriceChange } from '../../../domain'
import type { IBulkChangePrices } from '../../interfaces'

export default class BulkChangePricesUseCase implements IBulkChangePrices {
  constructor(private readonly products: IProductRepository) {}
  async execute(command: {
    productIds: string[]
    change: PriceChange
  }): Promise<{ updated: number }> {
    const updated = await this.products.bulkChangePrice(
      [...new Set(command.productIds)],
      command.change,
    )
    if (updated === null) throw new InvalidPriceError()
    return { updated }
  }
}
