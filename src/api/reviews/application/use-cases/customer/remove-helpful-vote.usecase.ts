import type { IReviewRepository } from '../../../domain'
import type { IRemoveHelpfulVote } from '../../interfaces'
export default class RemoveHelpfulVoteUseCase implements IRemoveHelpfulVote {
  constructor(private readonly reviews: IReviewRepository) {}
  async execute(userId: string, reviewId: string): Promise<void> {
    await this.reviews.removeVote(reviewId, userId)
  }
}
