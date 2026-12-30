import { type IReviewRepository, ReviewNotFoundError } from '../../../domain'
import type { IDeleteReview } from '../../interfaces'
export default class DeleteReviewUseCase implements IDeleteReview {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(id: string): Promise<void> {
    const review = await this.reviews.findById(id)
    if (!review) throw new ReviewNotFoundError()
    await this.reviews.delete(id)
  }
}
