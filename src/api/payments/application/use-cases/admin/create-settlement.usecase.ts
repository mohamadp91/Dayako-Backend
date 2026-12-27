import {
  type ISettlementRepository,
  NothingToSettleError,
  Settlement,
  SettlementNotFoundError,
} from '../../../domain'
import type { ICreateSettlement, SettlementDetail } from '../../interfaces'
import type { IOrderService } from '../../ports'
import { collectUnsettled } from '../../settlement-collection'
export default class CreateSettlementUseCase implements ICreateSettlement {
  constructor(
    private readonly orders: IOrderService,
    private readonly settlements: ISettlementRepository,
  ) {}
  async execute(command: {
    from: string
    to: string
    note: string | null
    createdBy: string
  }): Promise<SettlementDetail> {
    const collected = await collectUnsettled(
      this.orders,
      this.settlements,
      command.from,
      command.to,
    )
    if (!collected.orders.length) throw new NothingToSettleError()
    const settlement = Settlement.create({
      fromAt: collected.fromAt,
      toAt: collected.toAt,
      orders: collected.orders,
      note: command.note,
      createdBy: command.createdBy,
    })
    await this.settlements.create(settlement, collected.orders)
    const saved = await this.settlements.findById(settlement.id)
    if (!saved) throw new SettlementNotFoundError()
    return saved
  }
}
