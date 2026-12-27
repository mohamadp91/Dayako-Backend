import type { IProductQueryRepository, ProductSnapshot } from '../../../domain'
import type { ILookupProducts } from '../../interfaces'

export default class LookupProductsUseCase implements ILookupProducts {
  constructor(private readonly products: IProductQueryRepository) {}

  execute(ids: string[]): Promise<ProductSnapshot[]> {
    return this.products.lookup([...new Set(ids)])
  }
}
