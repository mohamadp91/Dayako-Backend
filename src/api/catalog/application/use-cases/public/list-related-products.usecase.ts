import {
  type IProductQueryRepository,
  type ProductCard,
  ProductNotFoundError,
  RELATED_LIMIT,
} from '../../../domain'
import type { IListRelatedProducts } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'
import { toCards } from '../../product-detail'

export default class ListRelatedProductsUseCase implements IListRelatedProducts {
  constructor(
    private readonly products: IProductQueryRepository,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(slug: string): Promise<ProductCard[]> {
    const view = await this.products.getView({ slug }, { publicOnly: true })
    if (!view) throw new ProductNotFoundError()
    const related = await this.products.listRelated(
      view.product.id,
      view.category.id,
      RELATED_LIMIT,
    )
    return toCards(related, this.settings)
  }
}
