import type { IOrderRepository } from '../../../domain'
import type { DeliveredItemView, IFindDeliveredItem } from '../../interfaces'
import { orderCode } from '../../order-detail'
import type { IOrdersSettings } from '../../ports'

export default class FindDeliveredItemUseCase implements IFindDeliveredItem {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly settings: IOrdersSettings,
  ) {}

  async execute(userId: string, orderItemId: string): Promise<DeliveredItemView | null> {
    const item = await this.orders.findDeliveredItem(userId, orderItemId)
    return item ? { ...item, code: orderCode(this.settings, item.orderNumber) } : null
  }
}
