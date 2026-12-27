export const TRANSACTION_STATUSES = ['pending', 'paid', 'failed'] as const
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number]
export type OrderPaymentMethod = 'online' | 'cod'

export interface TransactionProps {
  id: string
  orderId: string
  userId: string
  amount: number
  status: TransactionStatus
  gateway: string
  authority: string
  redirectUrl: string
  refId: string | null
  cardPan: string | null
  failReason: string | null
  refundRequired: boolean
  refundedAt: Date | null
  refundNote: string | null
  verifiedAt: Date | null
  createdAt: Date
  updatedAt: Date
}
export interface TransactionFilter {
  status?: TransactionStatus
  refundRequired?: boolean
  orderId?: string
}
export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
export type PaymentResult = { kind: 'paid' | 'refund_required' | 'failed' | 'pending' }
export interface PayableOrder {
  orderId: string
  code: string
  userId: string
  total: number
  payable: boolean
}
export interface CommissionOrderRow {
  orderId: string
  number: number
  method: OrderPaymentMethod
  itemsTotal: number
  discountTotal: number
  shippingFee: number
  commission: number
  paidAt: Date | null
  deliveredAt: Date | null
}
export interface SettlementOrder {
  orderId: string
  orderNumber: number
  method: OrderPaymentMethod
  goods: number
  shippingFee: number
  commission: number
}
export interface SettlementTotals {
  orderCount: number
  goodsTotal: number
  commissionTotal: number
  onlineCollected: number
  codCollected: number
  netDue: number
}
export interface SettlementProps extends SettlementTotals {
  id: string
  number: number
  fromAt: Date
  toAt: Date
  note: string | null
  paidAt: Date | null
  payoutReference: string | null
  createdBy: string
  createdAt: Date
  updatedAt: Date
}
export const goodsOf = (order: { itemsTotal: number; discountTotal: number }) =>
  order.itemsTotal - order.discountTotal
export function totalsOf(orders: SettlementOrder[]): SettlementTotals {
  let goodsTotal = 0,
    commissionTotal = 0,
    onlineCollected = 0,
    codCollected = 0
  for (const order of orders) {
    goodsTotal += order.goods
    commissionTotal += order.commission
    const collected = order.goods + order.shippingFee
    if (order.method === 'online') onlineCollected += collected
    else codCollected += collected
  }
  return {
    orderCount: orders.length,
    goodsTotal,
    commissionTotal,
    onlineCollected,
    codCollected,
    netDue: onlineCollected - commissionTotal,
  }
}
