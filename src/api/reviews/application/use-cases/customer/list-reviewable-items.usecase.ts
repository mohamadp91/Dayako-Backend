import type { DeliveredItem, IReviewRepository } from '../../../domain'
import type { IListReviewableItems } from '../../interfaces'
import type { IDeliveredItems } from '../../ports'

export default class ListReviewableItemsUseCase implements IListReviewableItems {
  constructor(
    private readonly reviews: IReviewRepository,
    private readonly delivered: IDeliveredItems,
  ) {}
  async execute(userId: string): Promise<DeliveredItem[]> {
    const items = await this.delivered.list(userId, 100)
    const reviewed = await this.reviews.reviewedItemIds(
      userId,
      items.map((item) => item.orderItemId),
    )
    return items.filter((item) => !reviewed.has(item.orderItemId)).slice(0, 50)
  }
}
