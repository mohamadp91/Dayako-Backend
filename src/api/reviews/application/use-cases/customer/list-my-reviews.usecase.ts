import type { IReviewRepository, Paged } from '../../../domain'
import type { IListMyReviews, MyReview } from '../../interfaces'
import type { IProductDirectory } from '../../ports'

export default class ListMyReviewsUseCase implements IListMyReviews {
  constructor(
    private readonly reviews: IReviewRepository,
    private readonly products: IProductDirectory,
  ) {}
  async execute(
    userId: string,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<MyReview>> {
    const result = await this.reviews.listByUser(userId, paging)
    const known = new Map(
      (await this.products.lookup([...new Set(result.items.map((r) => r.productId))])).map((p) => [
        p.id,
        p,
      ]),
    )
    return {
      ...result,
      items: result.items.map((review) => ({
        review,
        product: known.get(review.productId) ?? null,
      })),
    }
  }
}
