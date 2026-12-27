import type { IProductQueryRepository } from '../../../domain'
import type { IFindPublicProduct, ProductRef } from '../../interfaces'

export default class FindPublicProductUseCase implements IFindPublicProduct {
  constructor(private readonly products: IProductQueryRepository) {}

  async execute(slug: string): Promise<ProductRef | null> {
    const view = await this.products.getView({ slug }, { publicOnly: true })
    return view ? { id: view.product.id, slug: view.product.slug, name: view.product.name } : null
  }
}
