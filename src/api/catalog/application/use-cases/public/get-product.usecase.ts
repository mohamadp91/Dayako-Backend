import {
  type IProductQueryRepository,
  type ProductDetail,
  ProductNotFoundError,
} from '../../../domain'
import type { IGetProduct } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'
import { toDetail } from '../../product-detail'

export default class GetProductUseCase implements IGetProduct {
  constructor(
    private readonly products: IProductQueryRepository,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(slug: string): Promise<ProductDetail> {
    const view = await this.products.getView({ slug }, { publicOnly: true })
    if (!view) throw new ProductNotFoundError()
    return toDetail(view, this.settings)
  }
}
