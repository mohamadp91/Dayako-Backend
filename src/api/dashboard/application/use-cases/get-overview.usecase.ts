import { daysBetween, LOW_STOCK_AT, type Overview, resolveRange, type SalesDay } from '../../domain'
import type { IGetOverview, RangeQuery } from '../interfaces'
import type { IDashboardSources } from '../ports'
export default class GetOverviewUseCase implements IGetOverview {
  constructor(private readonly sources: IDashboardSources) {}
  async execute(query: RangeQuery): Promise<Overview> {
    const range = resolveRange(query, new Date())
    const [sales, orders, catalog, queues] = await Promise.all([
      this.sources.salesReport(range),
      this.sources.orderStats(range),
      this.sources.catalogStats(LOW_STOCK_AT),
      this.sources.queues(),
    ])
    const byDate = new Map(sales.days.map((day) => [day.date, day]))
    const days: SalesDay[] = daysBetween(range.from, range.to).map(
      (date) =>
        byDate.get(date) ?? {
          date,
          orders: 0,
          onlineOrders: 0,
          codOrders: 0,
          goods: 0,
          commission: 0,
        },
    )
    return {
      range,
      sales: {
        ...sales.totals,
        averageGoods:
          sales.totals.orders === 0 ? 0 : Math.round(sales.totals.goods / sales.totals.orders),
        days,
      },
      orders: { byStatus: orders.byStatus, toShip: orders.toShip },
      topProducts: orders.topProducts,
      catalog,
      queues,
    }
  }
}
