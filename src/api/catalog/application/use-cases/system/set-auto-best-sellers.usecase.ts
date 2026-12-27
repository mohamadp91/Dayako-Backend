import type { IProductRepository } from '../../../domain'
import type { ISetAutoBestSellers } from '../../interfaces'

export default class SetAutoBestSellersUseCase implements ISetAutoBestSellers {
  constructor(private readonly products: IProductRepository) {}

  async execute(productIds: string[]): Promise<void> {
    await this.products.setAutoBestSellers([...new Set(productIds)])
  }
}
