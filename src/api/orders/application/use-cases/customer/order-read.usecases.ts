import { type IOrderRepository, OrderNotFoundError } from '../../../domain'
import type { IGetMyOrder, IListMyOrders } from '../../interfaces'
import { loadDetail, toSummaryViews } from '../../order-detail'
import type { IOrdersSettings, IShippingService } from '../../ports'

export class ListMyOrdersUseCase implements IListMyOrders {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly settings: IOrdersSettings,
  ) {}
  async execute(userId: string, paging: { page: number; pageSize: number }) {
    const result = await this.orders.listForUser(userId, paging)
    return { ...result, items: toSummaryViews(result.items, this.settings) }
  }
}
export class GetMyOrderUseCase implements IGetMyOrder {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly shipping: IShippingService,
    private readonly settings: IOrdersSettings,
  ) {}
  async execute(userId: string, id: string) {
    const order = await this.orders.findById(id)
    if (!order || order.userId !== userId) throw new OrderNotFoundError()
    return loadDetail(order, this.shipping, this.settings)
  }
}
