import { type IReviewRepository, ReviewNotFoundError, type ReviewProps } from '../../../domain'
import type { IApproveReview } from '../../interfaces'
export default class ApproveReviewUseCase implements IApproveReview {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(id: string, actorId: string): Promise<ReviewProps> {
    const review = await this.reviews.findById(id)
    if (!review) throw new ReviewNotFoundError()
    review.approve(actorId, new Date())
    await this.reviews.save(review)
    return review.toProps()
  }
}
