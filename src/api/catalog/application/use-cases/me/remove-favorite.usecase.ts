import type { IFavoriteRepository } from '../../../domain'
import type { IRemoveFavorite } from '../../interfaces'

export default class RemoveFavoriteUseCase implements IRemoveFavorite {
  constructor(private readonly favorites: IFavoriteRepository) {}
  async execute(userId: string, productId: string): Promise<void> {
    await this.favorites.remove(userId, productId)
  }
}
