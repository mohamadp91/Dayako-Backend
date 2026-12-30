import type { Order } from '../entities'
import type {
  CartLimits,
  CartLine,
  CommissionOrder,
  CommissionQuery,
  CreateOrderResult,
  DeliveredItem,
  ExportOrderRow,
  OrderFilter,
  OrderStatus,
  OrderSummary,
  Paged,
  TopSeller,
} from '../value-objects'

export interface ICartRepository {
  lines(userId: string): Promise<CartLine[]>
  add(userId: string, productId: string, delta: number, limits: CartLimits): Promise<'ok' | 'limit'>
  set(
    userId: string,
    productId: string,
    quantity: number,
    limits: CartLimits,
  ): Promise<'ok' | 'limit'>
  remove(userId: string, productId: string): Promise<void>
  clear(userId: string): Promise<void>
}
export interface IOrderRepository {
  create(order: Order, clearCartFor: string): Promise<CreateOrderResult>
  save(order: Order): Promise<void>
  findById(id: string): Promise<Order | null>
  findByIdempotencyKey(userId: string, key: string): Promise<Order | null>
  listForUser(
    userId: string,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<OrderSummary>>
  listAdmin(
    filter: OrderFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<OrderSummary>>
  listForCommission(query: CommissionQuery): Promise<CommissionOrder[]>
  findExpiredIds(now: Date, limit: number): Promise<string[]>
  findDeliveredItem(userId: string, orderItemId: string): Promise<DeliveredItem | null>
  /** Newest delivery first. */
  listDeliveredItems(userId: string, limit: number): Promise<DeliveredItem[]>
  /** Products sold since `since` in orders that were not cancelled and not waiting for payment. */
  topSellers(query: {
    since: Date
    until?: Date
    limit: number
    minUnits: number
  }): Promise<TopSeller[]>
  /** How many orders are in each state: those made in `range`, or all of them. */
  countByStatus(range?: { from: Date; to: Date }): Promise<Record<OrderStatus, number>>
  /** Oldest first. Asking for one more than needed tells the caller there was too much. */
  listForExport(range: { from: Date; to: Date }, limit: number): Promise<ExportOrderRow[]>
}
