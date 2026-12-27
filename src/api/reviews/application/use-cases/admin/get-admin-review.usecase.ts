import { type IReviewRepository, ReviewNotFoundError, type ReviewProps } from '../../../domain'
import type { IGetAdminReview } from '../../interfaces'
export default class GetAdminReviewUseCase implements IGetAdminReview {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(id: string): Promise<ReviewProps> {
    const review = await this.reviews.findById(id)
    if (!review) throw new ReviewNotFoundError()
    return review.toProps()
  }
}
