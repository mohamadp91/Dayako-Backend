import { type IReviewRepository, ReviewNotFoundError, type ReviewProps } from '../../../domain'
import type { IUpdateMyReview } from '../../interfaces'
import type { IReviewsSettings } from '../../ports'

export default class UpdateMyReviewUseCase implements IUpdateMyReview {
  constructor(
    private readonly reviews: IReviewRepository,
    private readonly settings: IReviewsSettings,
  ) {}
  async execute(
    userId: string,
    id: string,
    patch: { rating?: number; title?: string | null; body?: string | null },
  ): Promise<ReviewProps> {
    const review = await this.reviews.findById(id)
    if (!review || review.userId !== userId) throw new ReviewNotFoundError()
    review.update(patch, this.settings.autoPublish(), new Date())
    await this.reviews.save(review)
    return review.toProps()
  }
}
