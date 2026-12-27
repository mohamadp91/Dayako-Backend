import { goodsOf, type ISettlementRepository, type SettlementOrder } from '../domain'
import type { IOrderService } from './ports'
import { dayAfter, dayStart } from './tehran-time'
export async function collectUnsettled(
  orders: IOrderService,
  settlements: ISettlementRepository,
  from: string,
  to: string,
): Promise<{ fromAt: Date; toAt: Date; orders: SettlementOrder[] }> {
  const fromAt = dayStart(from),
    toAt = dayAfter(to)
  const rows = await orders.listForCommission({ field: 'delivered', from: fromAt, to: toAt })
  const settled = await settlements.settledOrderIds(rows.map((row) => row.orderId))
  return {
    fromAt,
    toAt,
    orders: rows
      .filter((row) => !settled.has(row.orderId))
      .map((row) => ({
        orderId: row.orderId,
        orderNumber: row.number,
        method: row.method,
        goods: goodsOf(row),
        shippingFee: row.shippingFee,
        commission: row.commission,
      })),
  }
}
