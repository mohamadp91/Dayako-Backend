import { type IReviewRepository, ReviewNotFoundError, type ReviewProps } from '../../../domain'
import type { IDismissReports } from '../../interfaces'
export default class DismissReportsUseCase implements IDismissReports {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(id: string): Promise<ReviewProps> {
    if (!(await this.reviews.findById(id))) throw new ReviewNotFoundError()
    await this.reviews.dismissReports(id)
    const review = await this.reviews.findById(id)
    if (!review) throw new ReviewNotFoundError()
    return review.toProps()
  }
}
