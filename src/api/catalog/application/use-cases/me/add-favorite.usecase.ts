import {
  FavoriteLimitError,
  type IFavoriteRepository,
  type IProductQueryRepository,
  MAX_FAVORITES,
  ProductNotFoundError,
} from '../../../domain'
import type { IAddFavorite } from '../../interfaces'

export default class AddFavoriteUseCase implements IAddFavorite {
  constructor(
    private readonly favorites: IFavoriteRepository,
    private readonly products: IProductQueryRepository,
  ) {}
  async execute(userId: string, productId: string): Promise<void> {
    const view = await this.products.getView({ id: productId }, { publicOnly: true })
    if (!view) throw new ProductNotFoundError()
    const result = await this.favorites.add(userId, productId, MAX_FAVORITES)
    if (result === 'limit') throw new FavoriteLimitError()
  }
}
