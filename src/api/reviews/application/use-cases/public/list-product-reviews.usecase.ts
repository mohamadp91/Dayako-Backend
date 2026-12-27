import {
  type IReviewRepository,
  type Paged,
  type PublicReviewQuery,
  type RatingSummary,
  ReviewProductNotFoundError,
  type ReviewProps,
} from '../../../domain'
import type { IListProductReviews } from '../../interfaces'
import type { IProductDirectory } from '../../ports'

export default class ListProductReviewsUseCase implements IListProductReviews {
  constructor(
    private readonly reviews: IReviewRepository,
    private readonly products: IProductDirectory,
  ) {}
  async execute(
    slug: string,
    query: PublicReviewQuery,
    paging: { page: number; pageSize: number },
  ): Promise<{ summary: RatingSummary; page: Paged<ReviewProps> }> {
    const product = await this.products.findPublicBySlug(slug)
    if (!product) throw new ReviewProductNotFoundError()
    const [summary, page] = await Promise.all([
      this.reviews.summary(product.id),
      this.reviews.listPublished(product.id, query, paging),
    ])
    return { summary, page }
  }
}
