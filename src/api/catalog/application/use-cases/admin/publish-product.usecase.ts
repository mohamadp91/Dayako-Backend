import {
  type IProductQueryRepository,
  type IProductRepository,
  type ProductDetail,
  ProductNotFoundError,
} from '../../../domain'
import type { IPublishProduct } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'
import { toDetail } from '../../product-detail'

export default class PublishProductUseCase implements IPublishProduct {
  constructor(
    private readonly products: IProductRepository,
    private readonly queries: IProductQueryRepository,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(id: string): Promise<ProductDetail> {
    const product = await this.products.findById(id)
    if (!product) throw new ProductNotFoundError()
    product.publish(new Date())
    await this.products.save(product)
    const view = await this.queries.getView({ id }, { publicOnly: false })
    if (!view) throw new ProductNotFoundError()
    return toDetail(view, this.settings)
  }
}
