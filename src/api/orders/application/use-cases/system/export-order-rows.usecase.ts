import type { IOrderRepository } from '../../../domain'
import type { ExportOrderRowView, IExportOrderRows } from '../../interfaces'
import { orderCode } from '../../order-detail'
import type { IOrdersSettings } from '../../ports'

export default class ExportOrderRowsUseCase implements IExportOrderRows {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly settings: IOrdersSettings,
  ) {}

  async execute(range: { from: Date; to: Date }, limit: number): Promise<ExportOrderRowView[]> {
    const rows = await this.orders.listForExport(range, limit)
    return rows.map((row) => ({ ...row, code: orderCode(this.settings, row.number) }))
  }
}
