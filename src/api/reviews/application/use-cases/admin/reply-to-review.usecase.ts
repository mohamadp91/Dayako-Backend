import { type IReviewRepository, ReviewNotFoundError, type ReviewProps } from '../../../domain'
import type { IReplyToReview } from '../../interfaces'
export default class ReplyToReviewUseCase implements IReplyToReview {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(id: string, actorId: string, body: string): Promise<ReviewProps> {
    const review = await this.reviews.findById(id)
    if (!review) throw new ReviewNotFoundError()
    review.reply(body, actorId, new Date())
    await this.reviews.save(review)
    return review.toProps()
  }
}
