import { type ISettlementRepository, totalsOf } from '../../../domain'
import type { IPreviewSettlement, SettlementPreview } from '../../interfaces'
import type { IOrderService } from '../../ports'
import { collectUnsettled } from '../../settlement-collection'
export default class PreviewSettlementUseCase implements IPreviewSettlement {
  constructor(
    private readonly orders: IOrderService,
    private readonly settlements: ISettlementRepository,
  ) {}
  async execute(range: { from: string; to: string }): Promise<SettlementPreview> {
    const collected = await collectUnsettled(this.orders, this.settlements, range.from, range.to)
    return { ...collected, totals: totalsOf(collected.orders) }
  }
}
