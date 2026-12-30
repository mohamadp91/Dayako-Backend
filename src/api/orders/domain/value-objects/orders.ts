export const ORDER_STATUSES = [
  'pending_payment',
  'preparing',
  'shipped',
  'delivered',
  'cancelled',
] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]
export const PAYMENT_METHODS = ['online', 'cod'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]
export const PAYMENT_STATUSES = ['pending', 'paid', 'failed'] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]
export const MAX_CART_ITEMS = 50
export const MAX_ITEM_QUANTITY = 20
export const MAX_ORDER_TOTAL = 2_000_000_000
export interface AddressSnapshot {
  recipientName: string
  recipientMobile: string
  province: string
  city: string
  addressLine: string
  postalCode: string
}
export interface CartLine {
  productId: string
  quantity: number
}
export interface CartLimits {
  maxQuantity: number
  maxDistinct: number
}
export interface OrderItemInput {
  productId: string
  name: string
  sku: string
  imageKey: string | null
  unitPrice: number
  quantity: number
}
export interface OrderItemProps extends OrderItemInput {
  id: string
  orderId: string
  lineTotal: number
}
export interface HistoryEntry {
  status: OrderStatus
  note: string | null
  actorId: string | null
  createdAt: Date
}
export interface OrderProps {
  id: string
  number: number
  userId: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  idempotencyKey: string
  address: AddressSnapshot
  itemsTotal: number
  discountTotal: number
  couponCode: string | null
  shippingFee: number
  total: number
  commissionRateBp: number | null
  commissionAmount: number | null
  note: string | null
  expiresAt: Date | null
  paidAt: Date | null
  shippedAt: Date | null
  deliveredAt: Date | null
  cancelledAt: Date | null
  cancelReason: string | null
  version: number
  createdAt: Date
  updatedAt: Date
}
export interface OrderSummary {
  id: string
  number: number
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  total: number
  itemCount: number
  imageKey: string | null
  recipientName: string
  createdAt: Date
}
export interface OrderFilter {
  status?: OrderStatus
  paymentStatus?: PaymentStatus
  paymentMethod?: PaymentMethod
  q?: string
}
export interface CommissionOrder {
  orderId: string
  number: number
  paymentMethod: PaymentMethod
  status: OrderStatus
  itemsTotal: number
  discountTotal: number
  shippingFee: number
  commissionAmount: number
  paidAt: Date | null
  deliveredAt: Date | null
}
export interface CommissionQuery {
  field: 'paid' | 'delivered'
  from: Date
  to: Date
}
/** A line of a delivered order: the only thing a customer may review. */
export interface DeliveredItem {
  orderItemId: string
  orderId: string
  orderNumber: number
  productId: string
  name: string
  imageKey: string | null
  deliveredAt: Date
}
export interface TopSeller {
  productId: string
  name: string
  units: number
  /** What was paid for the goods, in toman: the line totals added up. */
  goods: number
}

export interface ExportOrderRow {
  number: number
  createdAt: Date
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  itemsTotal: number
  discountTotal: number
  shippingFee: number
  total: number
  commissionAmount: number | null
  couponCode: string | null
  province: string
  city: string
  paidAt: Date | null
  deliveredAt: Date | null
}
export interface ExportOrderRow {
  number: number
  createdAt: Date
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  itemsTotal: number
  discountTotal: number
  shippingFee: number
  total: number
  commissionAmount: number | null
  couponCode: string | null
  province: string
  city: string
  paidAt: Date | null
  deliveredAt: Date | null
}
export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
export interface OrderProduct {
  id: string
  slug: string
  name: string
  sku: string
  price: number
  stock: number
  imageKey: string | null
}
export interface ShippingQuote {
  fee: number
  codAvailable: boolean
}
export interface ShipmentInfo {
  courierName: string
  trackingCode: string
  trackingUrl: string | null
  shippedAt: Date
}
export type CreateOrderResult = { kind: 'created'; number: number } | { kind: 'duplicate' }
export type PaymentOutcome = 'paid' | 'already_paid' | 'rejected'
export interface OrderPaymentInfo {
  orderId: string
  code: string
  userId: string
  total: number
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  expiresAt: Date | null
  payable: boolean
}
export const commissionFor = (base: number, rateBp: number): number =>
  Math.round((base * rateBp) / 10_000)
export const canCancelByCustomer = (order: {
  status: OrderStatus
  paymentMethod: PaymentMethod
}): boolean =>
  order.status === 'pending_payment' ||
  (order.status === 'preparing' && order.paymentMethod === 'cod')
