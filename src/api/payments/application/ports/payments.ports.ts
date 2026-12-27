import type { CommissionOrderRow, PayableOrder } from '../../domain'
export interface GatewayRequest {
  amount: number
  orderCode: string
  description: string
  callbackUrl: string
}
export interface GatewayRequestResult {
  authority: string
  redirectUrl: string
}
export type GatewayVerification =
  | { kind: 'verified' | 'already_verified'; refId: string; cardPan: string | null }
  | { kind: 'not_paid' }
export interface IPaymentGateway {
  readonly name: string
  request(input: GatewayRequest): Promise<GatewayRequestResult>
  verify(input: { authority: string; amount: number }): Promise<GatewayVerification>
}
export interface IOrderService {
  getForPayment(orderId: string, userId: string): Promise<PayableOrder>
  markPaid(orderId: string): Promise<'paid' | 'already_paid' | 'rejected'>
  markPaymentFailed(orderId: string): Promise<void>
  listForCommission(query: {
    field: 'paid' | 'delivered'
    from: Date
    to: Date
  }): Promise<CommissionOrderRow[]>
}
export interface IPaymentsSettings {
  callbackUrl(): string
  reconcileIntervalSeconds(): number
}
