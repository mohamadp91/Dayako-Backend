import type { IReviewRepository } from '../../../domain'
import type { IGetReviewStats } from '../../interfaces'
export default class GetReviewStatsUseCase implements IGetReviewStats {
  constructor(private readonly reviews: IReviewRepository) {}
  execute(): Promise<{ pending: number; reported: number }> {
    return this.reviews.queueCounts()
  }
}
