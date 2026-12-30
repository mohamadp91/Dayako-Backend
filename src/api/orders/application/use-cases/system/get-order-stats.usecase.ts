import type { IOrderRepository } from '../../../domain'
import type { IGetOrderStats, OrderStatsView } from '../../interfaces'

const TOP_PRODUCTS = 5

export default class GetOrderStatsUseCase implements IGetOrderStats {
  constructor(private readonly orders: IOrderRepository) {}

  async execute(range: { from: Date; to: Date }): Promise<OrderStatsView> {
    const [byStatus, now, topProducts] = await Promise.all([
      this.orders.countByStatus(range),
      this.orders.countByStatus(),
      this.orders.topSellers({
        since: range.from,
        until: range.to,
        limit: TOP_PRODUCTS,
        minUnits: 1,
      }),
    ])
    return { byStatus, toShip: now.preparing, topProducts }
  }
}
