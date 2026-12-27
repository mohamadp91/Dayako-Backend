import {
  type ISettlementRepository,
  SettlementAlreadyPaidError,
  SettlementNotFoundError,
} from '../../../domain'
import type { IPaySettlement, SettlementDetail } from '../../interfaces'
export default class PaySettlementUseCase implements IPaySettlement {
  constructor(private readonly settlements: ISettlementRepository) {}
  async execute(id: string, reference: string): Promise<SettlementDetail> {
    const found = await this.settlements.findById(id)
    if (!found) throw new SettlementNotFoundError()
    if (found.settlement.paidAt || !(await this.settlements.markPaid(id, new Date(), reference)))
      throw new SettlementAlreadyPaidError()
    const saved = await this.settlements.findById(id)
    if (!saved) throw new SettlementNotFoundError()
    return saved
  }
}
