import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, desc, eq, ilike, inArray, lte, or, type SQL, sql } from 'drizzle-orm'

import type { Database } from '@common/db'
import { isUniqueViolation } from '@common/db/errors'
import { DATABASE } from '@common/di'

import {
  type CreateOrderResult,
  type IOrderRepository,
  Order,
  OrderConflictError,
  type OrderFilter,
  type OrderSummary,
  type Paged,
} from '../../domain'
import * as schema from '../models'

const o = schema.ordersOrders
const oi = schema.ordersOrderItems
const h = schema.ordersStatusHistory
const c = schema.ordersCarts
const ci = schema.ordersCartItems
const OUTER_ID = sql.raw('"orders_orders"."id"')
const summaryFields = {
  id: o.id,
  number: o.number,
  status: o.status,
  paymentMethod: o.paymentMethod,
  paymentStatus: o.paymentStatus,
  total: o.total,
  createdAt: o.createdAt,
  recipientName: sql<string>`${o.address}->>'recipientName'`.as('recipient_name'),
  itemCount:
    sql<number>`(select coalesce(sum(i.quantity), 0)::int from orders_order_items i where i.order_id = ${OUTER_ID})`.as(
      'item_count',
    ),
  imageKey: sql<
    string | null
  >`(select i.image_key from orders_order_items i where i.order_id = ${OUTER_ID} order by i.position asc limit 1)`.as(
    'image_key',
  ),
}
const escapeLike = (value: string) => value.replace(/[\\%_]/g, '\\$&')
@Injectable()
export class OrderRepository implements IOrderRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async create(order: Order, clearCartFor: string): Promise<CreateOrderResult> {
    const { number: _number, ...props } = order.toProps()
    try {
      return await this.db.transaction(async (tx) => {
        const [row] = await tx.insert(o).values(props).returning({ number: o.number })
        if (!row) throw new Error('The order could not be saved')
        if (order.items.length)
          await tx.insert(oi).values(order.items.map((item, position) => ({ ...item, position })))
        const history = order.drainHistory()
        if (history.length)
          await tx.insert(h).values(history.map((entry) => ({ ...entry, orderId: props.id })))
        await tx
          .delete(ci)
          .where(
            inArray(ci.cartId, tx.select({ id: c.id }).from(c).where(eq(c.userId, clearCartFor))),
          )
        return { kind: 'created', number: row.number }
      })
    } catch (error) {
      if (isUniqueViolation(error)) return { kind: 'duplicate' }
      throw error
    }
  }
  async save(order: Order) {
    const p = order.toProps()
    const history = order.drainHistory()
    await this.db.transaction(async (tx) => {
      const rows = await tx
        .update(o)
        .set({
          status: p.status,
          paymentStatus: p.paymentStatus,
          commissionRateBp: p.commissionRateBp,
          commissionAmount: p.commissionAmount,
          expiresAt: p.expiresAt,
          paidAt: p.paidAt,
          shippedAt: p.shippedAt,
          deliveredAt: p.deliveredAt,
          cancelledAt: p.cancelledAt,
          cancelReason: p.cancelReason,
          version: p.version + 1,
          updatedAt: p.updatedAt,
        })
        .where(and(eq(o.id, p.id), eq(o.version, p.version)))
        .returning({ id: o.id })
      if (!rows.length) throw new OrderConflictError()
      if (history.length)
        await tx.insert(h).values(history.map((entry) => ({ ...entry, orderId: p.id })))
    })
  }
  findById(id: string) {
    return this.load(eq(o.id, id))
  }
  findByIdempotencyKey(userId: string, key: string) {
    return this.load(and(eq(o.userId, userId), eq(o.idempotencyKey, key)))
  }
  listForUser(userId: string, paging: { page: number; pageSize: number }) {
    return this.page(eq(o.userId, userId), paging)
  }
  async listAdmin(filter: OrderFilter, paging: { page: number; pageSize: number }) {
    const conditions: SQL[] = []
    if (filter.status) conditions.push(eq(o.status, filter.status))
    if (filter.paymentStatus) conditions.push(eq(o.paymentStatus, filter.paymentStatus))
    if (filter.paymentMethod) conditions.push(eq(o.paymentMethod, filter.paymentMethod))
    if (filter.q) {
      const pattern = `%${escapeLike(filter.q)}%`
      const digits = filter.q.replace(/\D/g, '')
      conditions.push(
        or(
          digits.length > 0 && digits.length <= 9 ? eq(o.number, Number(digits)) : undefined,
          ilike(sql`${o.address}->>'recipientName'`, pattern),
          ilike(sql`${o.address}->>'recipientMobile'`, pattern),
        ) as SQL,
      )
    }
    return this.page(conditions.length ? and(...conditions) : undefined, paging)
  }
  async findExpiredIds(now: Date, limit: number) {
    return (
      await this.db
        .select({ id: o.id })
        .from(o)
        .where(and(eq(o.status, 'pending_payment'), lte(o.expiresAt, now)))
        .orderBy(asc(o.expiresAt), asc(o.id))
        .limit(limit)
    ).map((row) => row.id)
  }
  private async page(
    where: SQL | undefined,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<OrderSummary>> {
    const [rows, [totals]] = await Promise.all([
      this.db
        .select(summaryFields)
        .from(o)
        .where(where)
        .orderBy(desc(o.createdAt), desc(o.id))
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(o).where(where),
    ])
    return { items: rows, total: totals?.total ?? 0, page: paging.page, pageSize: paging.pageSize }
  }
  private async load(where: SQL | undefined): Promise<Order | null> {
    const [row] = await this.db.select().from(o).where(where).limit(1)
    if (!row) return null
    const [items, history] = await Promise.all([
      this.db.select().from(oi).where(eq(oi.orderId, row.id)).orderBy(asc(oi.position), asc(oi.id)),
      this.db.select().from(h).where(eq(h.orderId, row.id)).orderBy(asc(h.createdAt), asc(h.seq)),
    ])
    return Order.restore(row, items, history)
  }
}
