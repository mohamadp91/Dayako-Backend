import type { IFileStorage } from '@common/storage'

import { type IReviewRepository, ReviewNotFoundError } from '../../../domain'
import type { IDeleteMyReview } from '../../interfaces'
import { deletePhotos } from '../../photos'

export default class DeleteMyReviewUseCase implements IDeleteMyReview {
  constructor(
    private readonly reviews: IReviewRepository,
    private readonly storage: IFileStorage,
  ) {}
  async execute(userId: string, id: string): Promise<void> {
    const review = await this.reviews.findById(id)
    if (!review || review.userId !== userId) throw new ReviewNotFoundError()
    if (await this.reviews.delete(id)) await deletePhotos(this.storage, review.photoKeys)
  }
}
