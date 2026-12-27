import type { CommissionOrder, CommissionQuery, IOrderRepository } from '../../../domain'
import type { IListCommissionOrders } from '../../interfaces'

export default class ListCommissionOrdersUseCase implements IListCommissionOrders {
  constructor(private readonly orders: IOrderRepository) {}
  execute(query: CommissionQuery): Promise<CommissionOrder[]> {
    return this.orders.listForCommission(query)
  }
}
