import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, desc, eq, inArray, isNull } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import type {
  ISettlementRepository,
  Paged,
  Settlement,
  SettlementOrder,
  SettlementProps,
} from '../../domain'
import * as schema from '../models'

const s = schema.paymentsSettlements,
  so = schema.paymentsSettlementOrders
@Injectable()
export class SettlementRepository implements ISettlementRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async create(settlement: Settlement, orders: SettlementOrder[]): Promise<number> {
    const { number: _number, ...props } = settlement.toProps()
    return this.db.transaction(async (tx) => {
      const [row] = await tx.insert(s).values(props).returning({ number: s.number })
      if (!row) throw new Error('The settlement could not be saved')
      if (orders.length)
        await tx.insert(so).values(orders.map((order) => ({ ...order, settlementId: props.id })))
      return row.number
    })
  }
  async findById(id: string) {
    const [row] = await this.db.select().from(s).where(eq(s.id, id)).limit(1)
    if (!row) return null
    const orders = await this.db
      .select({
        orderId: so.orderId,
        orderNumber: so.orderNumber,
        method: so.method,
        goods: so.goods,
        shippingFee: so.shippingFee,
        commission: so.commission,
      })
      .from(so)
      .where(eq(so.settlementId, id))
      .orderBy(asc(so.orderNumber))
    return { settlement: row, orders }
  }
  async list(paging: { page: number; pageSize: number }): Promise<Paged<SettlementProps>> {
    const [items, [total]] = await Promise.all([
      this.db
        .select()
        .from(s)
        .orderBy(desc(s.createdAt), desc(s.id))
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(s),
    ])
    return { items, total: total?.total ?? 0, page: paging.page, pageSize: paging.pageSize }
  }
  async settledOrderIds(orderIds: string[]) {
    if (!orderIds.length) return new Set<string>()
    const rows = await this.db
      .select({ orderId: so.orderId })
      .from(so)
      .where(inArray(so.orderId, orderIds))
    return new Set(rows.map((row) => row.orderId))
  }
  async markPaid(id: string, now: Date, reference: string) {
    const rows = await this.db
      .update(s)
      .set({ paidAt: now, payoutReference: reference, updatedAt: now })
      .where(and(eq(s.id, id), isNull(s.paidAt)))
      .returning({ id: s.id })
    return rows.length > 0
  }
}
