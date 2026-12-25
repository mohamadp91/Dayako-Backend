import {
  type IProductQueryRepository,
  type ProductDetail,
  ProductNotFoundError,
} from '../../../domain'
import type { IGetAdminProduct } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'
import { toDetail } from '../../product-detail'

export default class GetAdminProductUseCase implements IGetAdminProduct {
  constructor(
    private readonly products: IProductQueryRepository,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(id: string): Promise<ProductDetail> {
    const view = await this.products.getView({ id }, { publicOnly: false })
    if (!view) throw new ProductNotFoundError()
    return toDetail(view, this.settings)
  }
}
