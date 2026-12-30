import type { PaymentTransaction, Settlement } from '../entities'
import type {
  Paged,
  SettlementOrder,
  SettlementProps,
  TransactionFilter,
  TransactionProps,
} from '../value-objects'
export interface ITransactionRepository {
  save(transaction: PaymentTransaction): Promise<void>
  findById(id: string): Promise<PaymentTransaction | null>
  findByAuthority(authority: string): Promise<PaymentTransaction | null>
  findOpenForOrder(orderId: string, since: Date): Promise<PaymentTransaction | null>
  hasOtherPaid(orderId: string, exceptId: string): Promise<boolean>
  list(
    filter: TransactionFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<TransactionProps>>
  findPending(createdBefore: Date, limit: number): Promise<PaymentTransaction[]>
  countRefundsWaiting(): Promise<number>
}
export interface ISettlementRepository {
  create(settlement: Settlement, orders: SettlementOrder[]): Promise<number>
  findById(id: string): Promise<{ settlement: SettlementProps; orders: SettlementOrder[] } | null>
  list(paging: { page: number; pageSize: number }): Promise<Paged<SettlementProps>>
  settledOrderIds(orderIds: string[]): Promise<Set<string>>
  markPaid(id: string, now: Date, reference: string): Promise<boolean>
}
