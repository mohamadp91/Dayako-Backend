import {
  AlreadyReviewedError,
  type IReviewRepository,
  maskName,
  Review,
  ReviewableItemNotFoundError,
  type ReviewProps,
} from '../../../domain'
import type { ISubmitReview, SubmitReviewCommand } from '../../interfaces'
import type { IDeliveredItems, IReviewsSettings, IUserNames } from '../../ports'

export default class SubmitReviewUseCase implements ISubmitReview {
  constructor(
    private readonly reviews: IReviewRepository,
    private readonly delivered: IDeliveredItems,
    private readonly names: IUserNames,
    private readonly settings: IReviewsSettings,
  ) {}
  async execute(userId: string, command: SubmitReviewCommand): Promise<ReviewProps> {
    const item = await this.delivered.find(userId, command.orderItemId)
    if (!item) throw new ReviewableItemNotFoundError()
    if (await this.reviews.findByOrderItemId(item.orderItemId)) throw new AlreadyReviewedError()
    const name = await this.names.find(userId)
    const review = Review.create({
      productId: item.productId,
      orderItemId: item.orderItemId,
      orderId: item.orderId,
      userId,
      productName: item.name,
      authorName: maskName(name?.firstName ?? null, name?.lastName ?? null),
      rating: command.rating,
      title: command.title ?? null,
      body: command.body ?? null,
      autoPublish: this.settings.autoPublish(),
    })
    if ((await this.reviews.create(review)) === 'duplicate') throw new AlreadyReviewedError()
    return review.toProps()
  }
}
