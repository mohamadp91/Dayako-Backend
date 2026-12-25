import type { Order } from '../entities'
import type {
  CartLimits,
  CartLine,
  CreateOrderResult,
  OrderFilter,
  OrderSummary,
  Paged,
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
  findExpiredIds(now: Date, limit: number): Promise<string[]>
}
