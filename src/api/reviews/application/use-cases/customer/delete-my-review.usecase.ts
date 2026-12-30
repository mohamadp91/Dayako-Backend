import { type IReviewRepository, ReviewNotFoundError } from '../../../domain'
import type { IDeleteMyReview } from '../../interfaces'

export default class DeleteMyReviewUseCase implements IDeleteMyReview {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(userId: string, id: string): Promise<void> {
    const review = await this.reviews.findById(id)
    if (!review || review.userId !== userId) throw new ReviewNotFoundError()
    await this.reviews.delete(id)
  }
}
