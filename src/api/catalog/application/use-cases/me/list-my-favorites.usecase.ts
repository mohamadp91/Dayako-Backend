import type { IProductQueryRepository, Paged, ProductCard } from '../../../domain'
import type { IListMyFavorites } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'
import { toCards } from '../../product-detail'

export default class ListMyFavoritesUseCase implements IListMyFavorites {
  constructor(
    private readonly products: IProductQueryRepository,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(
    userId: string,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<ProductCard>> {
    const result = await this.products.listFavorites(userId, paging)
    return { ...result, items: toCards(result.items, this.settings) }
  }
}
