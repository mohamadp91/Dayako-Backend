import { type IReviewRepository, ReviewNotFoundError, type ReviewProps } from '../../../domain'
import type { IRejectReview } from '../../interfaces'
export default class RejectReviewUseCase implements IRejectReview {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(id: string, actorId: string, reason: string): Promise<ReviewProps> {
    const review = await this.reviews.findById(id)
    if (!review) throw new ReviewNotFoundError()
    review.reject(actorId, reason, new Date())
    await this.reviews.save(review)
    return review.toProps()
  }
}
