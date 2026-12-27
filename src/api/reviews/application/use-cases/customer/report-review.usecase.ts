import { type IReviewRepository, OwnReviewError, ReviewNotFoundError } from '../../../domain'
import type { IReportReview } from '../../interfaces'
export default class ReportReviewUseCase implements IReportReview {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(userId: string, reviewId: string, reason: string): Promise<void> {
    const review = await this.reviews.findById(reviewId)
    if (review?.status !== 'published') throw new ReviewNotFoundError()
    if (review.userId === userId) throw new OwnReviewError()
    await this.reviews.addReport(reviewId, userId, reason)
  }
}
