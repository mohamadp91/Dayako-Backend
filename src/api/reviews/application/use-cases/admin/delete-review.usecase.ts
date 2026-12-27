import type { IFileStorage } from '@common/storage'

import { type IReviewRepository, ReviewNotFoundError } from '../../../domain'
import type { IDeleteReview } from '../../interfaces'
import { deletePhotos } from '../../photos'
export default class DeleteReviewUseCase implements IDeleteReview {
  constructor(
    private readonly reviews: IReviewRepository,
    private readonly storage: IFileStorage,
  ) {}
  async execute(id: string): Promise<void> {
    const review = await this.reviews.findById(id)
    if (!review) throw new ReviewNotFoundError()
    if (await this.reviews.delete(id)) await deletePhotos(this.storage, review.photoKeys)
  }
}
