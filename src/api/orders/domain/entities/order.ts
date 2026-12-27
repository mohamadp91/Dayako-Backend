import { randomUUID } from 'node:crypto'

import {
  CannotCancelOrderError,
  InvalidOrderTransitionError,
  OrderTotalTooLargeError,
} from '../errors'
import {
  type AddressSnapshot,
  canCancelByCustomer,
  commissionFor,
  type HistoryEntry,
  MAX_ORDER_TOTAL,
  type OrderItemInput,
  type OrderItemProps,
  type OrderProps,
  type OrderStatus,
  type PaymentMethod,
  type PaymentOutcome,
} from '../value-objects'

const MINUTE = 60_000
export interface PlaceOrderInput {
  userId: string
  idempotencyKey: string
  address: AddressSnapshot
  items: OrderItemInput[]
  paymentMethod: PaymentMethod
  shippingFee: number
  discountTotal?: number
  couponCode?: string | null
  note?: string | null
  paymentWindowMinutes: number
}
export interface CancelInput {
  reason: string
  actorId: string | null
  byCustomer: boolean
}
export class Order {
  private constructor(
    private readonly props: OrderProps,
    private readonly itemList: OrderItemProps[],
    private readonly historyList: HistoryEntry[],
    private pending: HistoryEntry[],
  ) {}
  static place(input: PlaceOrderInput, now = new Date()): Order {
    const id = randomUUID()
    const items = input.items.map((item) => ({
      ...item,
      id: randomUUID(),
      orderId: id,
      lineTotal: item.unitPrice * item.quantity,
    }))
    const itemsTotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
    const discountTotal = input.discountTotal ?? 0
    const total = itemsTotal - discountTotal + input.shippingFee
    if (itemsTotal > MAX_ORDER_TOTAL || total > MAX_ORDER_TOTAL || total < 0)
      throw new OrderTotalTooLargeError()
    const online = input.paymentMethod === 'online'
    const props: OrderProps = {
      id,
      number: 0,
      userId: input.userId,
      status: online ? 'pending_payment' : 'preparing',
      paymentMethod: input.paymentMethod,
      paymentStatus: 'pending',
      idempotencyKey: input.idempotencyKey,
      address: input.address,
      itemsTotal,
      discountTotal,
      couponCode: input.couponCode ?? null,
      shippingFee: input.shippingFee,
      total,
      commissionRateBp: null,
      commissionAmount: null,
      note: input.note ?? null,
      expiresAt: online ? new Date(now.getTime() + input.paymentWindowMinutes * MINUTE) : null,
      paidAt: null,
      shippedAt: null,
      deliveredAt: null,
      cancelledAt: null,
      cancelReason: null,
      version: 0,
      createdAt: now,
      updatedAt: now,
    }
    const order = new Order(props, items, [], [])
    order.record('pending_payment', null, null, now)
    if (!online) order.record('preparing', 'cod', null, now)
    return order
  }
  static restore(props: OrderProps, items: OrderItemProps[], history: HistoryEntry[]) {
    return new Order({ ...props }, items, history, [])
  }
  toProps() {
    return { ...this.props }
  }
  get id() {
    return this.props.id
  }
  get userId() {
    return this.props.userId
  }
  get items() {
    return [...this.itemList]
  }
  get history() {
    return [...this.historyList]
  }
  drainHistory() {
    const entries = this.pending
    this.pending = []
    return entries
  }
  isPayable(now: Date) {
    const p = this.props
    return (
      p.paymentMethod === 'online' &&
      p.status === 'pending_payment' &&
      p.paymentStatus !== 'paid' &&
      (p.expiresAt === null || p.expiresAt > now)
    )
  }
  markPaid(now: Date, rateBp: number): PaymentOutcome {
    const p = this.props
    if (p.paymentMethod !== 'online') return 'rejected'
    if (p.paymentStatus === 'paid') return 'already_paid'
    if (p.status !== 'pending_payment') return 'rejected'
    p.paymentStatus = 'paid'
    p.status = 'preparing'
    p.paidAt = now
    p.expiresAt = null
    this.snapshotCommission(rateBp)
    p.updatedAt = now
    this.record('preparing', null, null, now)
    return 'paid'
  }
  markPaymentFailed(now: Date) {
    const p = this.props
    if (
      p.paymentMethod !== 'online' ||
      p.status !== 'pending_payment' ||
      p.paymentStatus === 'paid'
    )
      return false
    p.paymentStatus = 'failed'
    p.updatedAt = now
    return true
  }
  markShipped(now: Date, actorId: string | null) {
    const p = this.props
    if (p.status !== 'preparing' || (p.paymentMethod === 'online' && p.paymentStatus !== 'paid'))
      throw new InvalidOrderTransitionError()
    p.status = 'shipped'
    p.shippedAt = now
    p.updatedAt = now
    this.record('shipped', null, actorId, now)
  }
  markDelivered(now: Date, actorId: string | null, rateBp: number) {
    const p = this.props
    if (p.status !== 'shipped') throw new InvalidOrderTransitionError()
    if (p.paymentStatus !== 'paid') {
      p.paymentStatus = 'paid'
      p.paidAt = now
      this.snapshotCommission(rateBp)
    }
    p.status = 'delivered'
    p.deliveredAt = now
    p.updatedAt = now
    this.record('delivered', null, actorId, now)
  }
  cancel(now: Date, input: CancelInput) {
    const p = this.props
    if (p.status !== 'pending_payment' && p.status !== 'preparing')
      throw new InvalidOrderTransitionError()
    if (input.byCustomer && !canCancelByCustomer(p)) throw new CannotCancelOrderError()
    p.status = 'cancelled'
    p.cancelledAt = now
    p.cancelReason = input.reason
    p.expiresAt = null
    p.updatedAt = now
    this.record('cancelled', input.reason, input.actorId, now)
  }
  expire(now: Date) {
    const p = this.props
    if (p.status !== 'pending_payment' || !p.expiresAt || p.expiresAt > now) return false
    this.cancel(now, { reason: 'payment_timeout', actorId: null, byCustomer: false })
    return true
  }
  private snapshotCommission(rateBp: number) {
    const p = this.props
    p.commissionRateBp = rateBp
    p.commissionAmount = commissionFor(p.itemsTotal - p.discountTotal, rateBp)
  }
  private record(
    status: OrderStatus,
    note: string | null,
    actorId: string | null,
    createdAt: Date,
  ) {
    this.pending.push({ status, note, actorId, createdAt })
  }
}
