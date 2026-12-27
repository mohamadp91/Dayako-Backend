import { type IReviewRepository, OwnReviewError, ReviewNotFoundError } from '../../../domain'
import type { IAddHelpfulVote } from '../../interfaces'
export default class AddHelpfulVoteUseCase implements IAddHelpfulVote {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(userId: string, reviewId: string): Promise<void> {
    const review = await this.reviews.findById(reviewId)
    if (review?.status !== 'published') throw new ReviewNotFoundError()
    if (review.userId === userId) throw new OwnReviewError()
    await this.reviews.addVote(reviewId, userId)
  }
}
