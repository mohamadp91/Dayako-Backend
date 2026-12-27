import type { IProductRepository, ProductPrice } from '../../../domain'
import type { IGetProductPrices } from '../../interfaces'

export default class GetProductPricesUseCase implements IGetProductPrices {
  constructor(private readonly products: IProductRepository) {}
  execute(ids: string[]): Promise<ProductPrice[]> {
    return this.products.pricesOf([...new Set(ids)])
  }
}
