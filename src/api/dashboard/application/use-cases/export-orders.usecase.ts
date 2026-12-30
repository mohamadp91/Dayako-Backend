import { EXPORT_ROW_LIMIT, ExportTooLargeError, resolveRange, toCsv } from '../../domain'
import type { CsvFile, IExportOrders, RangeQuery } from '../interfaces'
import type { IDashboardSources } from '../ports'
export const ORDER_HEADERS = [
  'order_code',
  'created_at',
  'status',
  'payment_method',
  'payment_status',
  'items_total',
  'discount_total',
  'shipping_fee',
  'total',
  'commission',
  'coupon',
  'province',
  'city',
  'paid_at',
  'delivered_at',
]
export default class ExportOrdersUseCase implements IExportOrders {
  constructor(private readonly sources: IDashboardSources) {}
  async execute(query: RangeQuery): Promise<CsvFile> {
    const range = resolveRange(query, new Date())
    const rows = await this.sources.orderRows(range, EXPORT_ROW_LIMIT + 1)
    if (rows.length > EXPORT_ROW_LIMIT) throw new ExportTooLargeError()
    return {
      filename: `orders-${range.from}_${range.to}.csv`,
      csv: toCsv(
        ORDER_HEADERS,
        rows.map((row) => [
          row.code,
          row.createdAt,
          row.status,
          row.paymentMethod,
          row.paymentStatus,
          row.itemsTotal,
          row.discountTotal,
          row.shippingFee,
          row.total,
          row.commission,
          row.coupon,
          row.province,
          row.city,
          row.paidAt,
          row.deliveredAt,
        ]),
      ),
    }
  }
}
