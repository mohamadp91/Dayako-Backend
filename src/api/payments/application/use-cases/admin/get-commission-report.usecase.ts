import type { IGetCommissionReport } from '../../interfaces'
import type { IOrderService } from '../../ports'
import { buildReport, type CommissionReport } from '../../report'
import { dayAfter, dayStart } from '../../tehran-time'
export default class GetCommissionReportUseCase implements IGetCommissionReport {
  constructor(private readonly orders: IOrderService) {}
  async execute(range: { from: string; to: string }): Promise<CommissionReport> {
    const rows = await this.orders.listForCommission({
      field: 'paid',
      from: dayStart(range.from),
      to: dayAfter(range.to),
    })
    return buildReport(rows)
  }
}
