import { type ISettlementRepository, SettlementNotFoundError } from '../../../domain'
import type { IGetSettlement, SettlementDetail } from '../../interfaces'
export default class GetSettlementUseCase implements IGetSettlement {
  constructor(private readonly settlements: ISettlementRepository) {}
  async execute(id: string): Promise<SettlementDetail> {
    const found = await this.settlements.findById(id)
    if (!found) throw new SettlementNotFoundError()
    return found
  }
}
