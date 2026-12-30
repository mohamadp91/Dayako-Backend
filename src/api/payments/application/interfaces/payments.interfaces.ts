import type {
  Paged,
  PaymentResult,
  SettlementOrder,
  SettlementProps,
  SettlementTotals,
  TransactionFilter,
  TransactionProps,
} from '../../domain'
import type { CommissionReport } from '../report'
export interface IStartPayment {
  execute(
    userId: string,
    orderId: string,
  ): Promise<{ transactionId: string; redirectUrl: string; reused: boolean }>
}
export interface CompletePaymentCommand {
  authority: string
  cancelled: boolean
}
export interface ICompletePayment {
  execute(
    command: CompletePaymentCommand,
  ): Promise<{ kind: PaymentResult['kind']; orderId: string; orderCode: string }>
}
export interface IReconcilePayments {
  execute(now?: Date): Promise<{ checked: number; paid: number; expired: number }>
}
export interface IListTransactions {
  execute(
    filter: TransactionFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<TransactionProps>>
}
export interface IRefundTransaction {
  execute(id: string, note: string): Promise<TransactionProps>
}
export interface IGetCommissionReport {
  execute(range: { from: string; to: string }): Promise<CommissionReport>
}
export interface SettlementPreview {
  fromAt: Date
  toAt: Date
  totals: SettlementTotals
  orders: SettlementOrder[]
}
export interface SettlementDetail {
  settlement: SettlementProps
  orders: SettlementOrder[]
}
export interface IPreviewSettlement {
  execute(range: { from: string; to: string }): Promise<SettlementPreview>
}
export interface ICreateSettlement {
  execute(command: {
    from: string
    to: string
    note: string | null
    createdBy: string
  }): Promise<SettlementDetail>
}
export interface IListSettlements {
  execute(paging: { page: number; pageSize: number }): Promise<Paged<SettlementProps>>
}
export interface IGetSettlement {
  execute(id: string): Promise<SettlementDetail>
}
export interface IPaySettlement {
  execute(id: string, reference: string): Promise<SettlementDetail>
}
export interface IGetPaymentStats {
  execute(): Promise<{ refundsWaiting: number }>
}
