import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, desc, eq, gte, isNull, lt, ne, type SQL } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import {
  type ITransactionRepository,
  type Paged,
  PaymentTransaction,
  type TransactionFilter,
  type TransactionProps,
} from '../../domain'
import * as schema from '../models'

const t = schema.paymentsTransactions
@Injectable()
export class TransactionRepository implements ITransactionRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async save(transaction: PaymentTransaction) {
    const p = transaction.toProps()
    await this.db
      .insert(t)
      .values(p)
      .onConflictDoUpdate({
        target: t.id,
        set: {
          status: p.status,
          refId: p.refId,
          cardPan: p.cardPan,
          failReason: p.failReason,
          refundRequired: p.refundRequired,
          refundedAt: p.refundedAt,
          refundNote: p.refundNote,
          verifiedAt: p.verifiedAt,
          updatedAt: p.updatedAt,
        },
      })
  }
  async findById(id: string) {
    const [row] = await this.db.select().from(t).where(eq(t.id, id)).limit(1)
    return row ? PaymentTransaction.restore(row) : null
  }
  async findByAuthority(authority: string) {
    const [row] = await this.db.select().from(t).where(eq(t.authority, authority)).limit(1)
    return row ? PaymentTransaction.restore(row) : null
  }
  async findOpenForOrder(orderId: string, since: Date) {
    const [row] = await this.db
      .select()
      .from(t)
      .where(and(eq(t.orderId, orderId), eq(t.status, 'pending'), gte(t.createdAt, since)))
      .orderBy(desc(t.createdAt), desc(t.id))
      .limit(1)
    return row ? PaymentTransaction.restore(row) : null
  }
  async hasOtherPaid(orderId: string, exceptId: string) {
    const rows = await this.db
      .select({ id: t.id })
      .from(t)
      .where(and(eq(t.orderId, orderId), eq(t.status, 'paid'), ne(t.id, exceptId)))
      .limit(1)
    return rows.length > 0
  }
  async list(
    filter: TransactionFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<TransactionProps>> {
    const conditions: SQL[] = []
    if (filter.status) conditions.push(eq(t.status, filter.status))
    if (filter.orderId) conditions.push(eq(t.orderId, filter.orderId))
    if (filter.refundRequired !== undefined) {
      conditions.push(eq(t.refundRequired, filter.refundRequired))
      if (filter.refundRequired) conditions.push(isNull(t.refundedAt))
    }
    const where = conditions.length ? and(...conditions) : undefined
    const [rows, [totals]] = await Promise.all([
      this.db
        .select()
        .from(t)
        .where(where)
        .orderBy(desc(t.createdAt), desc(t.id))
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(t).where(where),
    ])
    return { items: rows, total: totals?.total ?? 0, page: paging.page, pageSize: paging.pageSize }
  }
  async findPending(createdBefore: Date, limit: number) {
    const rows = await this.db
      .select()
      .from(t)
      .where(and(eq(t.status, 'pending'), lt(t.createdAt, createdBefore)))
      .orderBy(asc(t.createdAt), asc(t.id))
      .limit(limit)
    return rows.map((row) => PaymentTransaction.restore(row))
  }
  async countRefundsWaiting(): Promise<number> {
    const [row] = await this.db
      .select({ total: count() })
      .from(t)
      .where(and(eq(t.refundRequired, true), isNull(t.refundedAt)))
    return row?.total ?? 0
  }
}
