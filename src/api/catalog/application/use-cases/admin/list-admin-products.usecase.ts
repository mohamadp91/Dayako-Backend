import type {
  AdminProductFilter,
  IProductQueryRepository,
  Paged,
  ProductCard,
} from '../../../domain'
import type { IListAdminProducts } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'
import { toCards } from '../../product-detail'

export default class ListAdminProductsUseCase implements IListAdminProducts {
  constructor(
    private readonly products: IProductQueryRepository,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(
    filter: AdminProductFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<ProductCard>> {
    const result = await this.products.listAdmin(filter, paging)
    return { ...result, items: toCards(result.items, this.settings) }
  }
}
