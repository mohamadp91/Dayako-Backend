import type { ISettlementRepository, Paged, SettlementProps } from '../../../domain'
import type { IListSettlements } from '../../interfaces'
export default class ListSettlementsUseCase implements IListSettlements {
  constructor(private readonly settlements: ISettlementRepository) {}
  execute(paging: { page: number; pageSize: number }): Promise<Paged<SettlementProps>> {
    return this.settlements.list(paging)
  }
}
