import type { IOrderRepository } from '../../../domain'
import type { DeliveredItemView, IListDeliveredItems } from '../../interfaces'
import { orderCode } from '../../order-detail'
import type { IOrdersSettings } from '../../ports'

export default class ListDeliveredItemsUseCase implements IListDeliveredItems {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly settings: IOrdersSettings,
  ) {}

  async execute(userId: string, limit: number): Promise<DeliveredItemView[]> {
    const items = await this.orders.listDeliveredItems(userId, limit)
    return items.map((item) => ({ ...item, code: orderCode(this.settings, item.orderNumber) }))
  }
}
