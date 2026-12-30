import { Inject, Injectable } from '@nestjs/common'
import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  isNotNull,
  lt,
  lte,
  ne,
  notInArray,
  or,
  type SQL,
  sql,
} from 'drizzle-orm'

import type { Database } from '@common/db'
import { isUniqueViolation } from '@common/db/errors'
import { DATABASE } from '@common/di'

import {
  type CommissionOrder,
  type CommissionQuery,
  type CreateOrderResult,
  type DeliveredItem,
  type ExportOrderRow,
  type IOrderRepository,
  ORDER_STATUSES,
  Order,
  OrderConflictError,
  type OrderFilter,
  type OrderStatus,
  type OrderSummary,
  type Paged,
  type TopSeller,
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
const deliveredFields = {
  orderItemId: oi.id,
  orderId: o.id,
  orderNumber: o.number,
  productId: oi.productId,
  name: oi.name,
  imageKey: oi.imageKey,
  deliveredAt: o.deliveredAt,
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
  async listForCommission(query: CommissionQuery): Promise<CommissionOrder[]> {
    const column = query.field === 'paid' ? o.paidAt : o.deliveredAt
    const rows = await this.db
      .select({
        orderId: o.id,
        number: o.number,
        paymentMethod: o.paymentMethod,
        status: o.status,
        itemsTotal: o.itemsTotal,
        discountTotal: o.discountTotal,
        shippingFee: o.shippingFee,
        commissionAmount: o.commissionAmount,
        paidAt: o.paidAt,
        deliveredAt: o.deliveredAt,
      })
      .from(o)
      .where(
        and(
          eq(o.paymentStatus, 'paid'),
          query.field === 'paid' ? ne(o.status, 'cancelled') : eq(o.status, 'delivered'),
          isNotNull(o.commissionAmount),
          gte(column, query.from),
          lt(column, query.to),
        ),
      )
      .orderBy(asc(column), asc(o.id))
    return rows.map((row) => ({ ...row, commissionAmount: row.commissionAmount ?? 0 }))
  }
  async findDeliveredItem(userId: string, orderItemId: string): Promise<DeliveredItem | null> {
    const [row] = await this.db
      .select(deliveredFields)
      .from(oi)
      .innerJoin(o, eq(o.id, oi.orderId))
      .where(and(eq(oi.id, orderItemId), eq(o.userId, userId), eq(o.status, 'delivered')))
      .limit(1)
    return row?.deliveredAt ? { ...row, deliveredAt: row.deliveredAt } : null
  }

  async listDeliveredItems(userId: string, limit: number): Promise<DeliveredItem[]> {
    const rows = await this.db
      .select(deliveredFields)
      .from(oi)
      .innerJoin(o, eq(o.id, oi.orderId))
      .where(and(eq(o.userId, userId), eq(o.status, 'delivered')))
      .orderBy(desc(o.deliveredAt), asc(oi.position))
      .limit(limit)
    return rows.flatMap((row) =>
      row.deliveredAt ? [{ ...row, deliveredAt: row.deliveredAt }] : [],
    )
  }

  async topSellers(query: {
    since: Date
    until?: Date
    limit: number
    minUnits: number
  }): Promise<TopSeller[]> {
    const units = sql<number>`sum(${oi.quantity})::int`
    return this.db
      .select({
        productId: oi.productId,
        name: sql<string>`max(${oi.name})`,
        units,
        goods: sql<number>`sum(${oi.lineTotal})::int`,
      })
      .from(oi)
      .innerJoin(o, eq(o.id, oi.orderId))
      .where(
        and(
          notInArray(o.status, ['cancelled', 'pending_payment']),
          gte(o.createdAt, query.since),
          query.until ? lt(o.createdAt, query.until) : undefined,
        ),
      )
      .groupBy(oi.productId)
      .having(sql`sum(${oi.quantity}) >= ${query.minUnits}`)
      .orderBy(desc(sql`sum(${oi.quantity})`), asc(oi.productId))
      .limit(query.limit)
  }
  async countByStatus(range?: { from: Date; to: Date }): Promise<Record<OrderStatus, number>> {
    const rows = await this.db
      .select({ status: o.status, n: count() })
      .from(o)
      .where(range ? and(gte(o.createdAt, range.from), lt(o.createdAt, range.to)) : undefined)
      .groupBy(o.status)
    const result = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0])) as Record<
      OrderStatus,
      number
    >
    for (const row of rows) result[row.status] = row.n
    return result
  }
  async listForExport(range: { from: Date; to: Date }, limit: number): Promise<ExportOrderRow[]> {
    return this.db
      .select({
        number: o.number,
        createdAt: o.createdAt,
        status: o.status,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        itemsTotal: o.itemsTotal,
        discountTotal: o.discountTotal,
        shippingFee: o.shippingFee,
        total: o.total,
        commissionAmount: o.commissionAmount,
        couponCode: o.couponCode,
        province: sql<string>`${o.address}->>'province'`,
        city: sql<string>`${o.address}->>'city'`,
        paidAt: o.paidAt,
        deliveredAt: o.deliveredAt,
      })
      .from(o)
      .where(and(gte(o.createdAt, range.from), lt(o.createdAt, range.to)))
      .orderBy(asc(o.createdAt), asc(o.id))
      .limit(limit)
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
