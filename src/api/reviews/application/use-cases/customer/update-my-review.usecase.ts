import type { IFileStorage } from '@common/storage'

import { type IReviewRepository, ReviewNotFoundError, type ReviewProps } from '../../../domain'
import type { IUpdateMyReview } from '../../interfaces'
import { deletePhotos, verifyPhotos } from '../../photos'
import type { IReviewsSettings } from '../../ports'

export default class UpdateMyReviewUseCase implements IUpdateMyReview {
  constructor(
    private readonly reviews: IReviewRepository,
    private readonly storage: IFileStorage,
    private readonly settings: IReviewsSettings,
  ) {}
  async execute(
    userId: string,
    id: string,
    patch: { rating?: number; title?: string | null; body?: string | null; photoKeys?: string[] },
  ): Promise<ReviewProps> {
    const review = await this.reviews.findById(id)
    if (!review || review.userId !== userId) throw new ReviewNotFoundError()
    const before = review.photoKeys
    if (patch.photoKeys)
      await verifyPhotos(this.storage, this.settings, userId, patch.photoKeys, before)
    review.update(patch, this.settings.autoPublish(), new Date())
    await this.reviews.save(review)
    if (patch.photoKeys)
      await deletePhotos(
        this.storage,
        before.filter((key) => !patch.photoKeys?.includes(key)),
      )
    return review.toProps()
  }
}
