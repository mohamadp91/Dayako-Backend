import { type IReviewRepository, ReviewNotFoundError, type ReviewProps } from '../../../domain'
import type { IRemoveReply } from '../../interfaces'
export default class RemoveReplyUseCase implements IRemoveReply {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(id: string): Promise<ReviewProps> {
    const review = await this.reviews.findById(id)
    if (!review) throw new ReviewNotFoundError()
    review.removeReply(new Date())
    await this.reviews.save(review)
    return review.toProps()
  }
}
