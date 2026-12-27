import { Inject, Injectable } from '@nestjs/common'
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  inArray,
  isNull,
  lt,
  lte,
  ne,
  type SQL,
  sql,
} from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import {
  type ActiveDiscount,
  type DiscountFilter,
  type DiscountPlanItem,
  type ITimedDiscountRepository,
  type Paged,
  TimedDiscount,
} from '../../domain'
import * as schema from '../models'

const t = schema.promotionsTimedDiscounts
@Injectable()
export class TimedDiscountRepository implements ITimedDiscountRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async create(discount: TimedDiscount) {
    await this.db.insert(t).values(discount.toProps())
  }
  async update(discount: TimedDiscount) {
    const p = discount.toProps()
    const rows = await this.db
      .update(t)
      .set({
        title: p.title,
        percent: p.percent,
        productIds: p.productIds,
        startsAt: p.startsAt,
        endsAt: p.endsAt,
        updatedAt: p.updatedAt,
      })
      .where(and(eq(t.id, p.id), eq(t.state, 'scheduled')))
      .returning({ id: t.id })
    return rows.length > 0
  }
  async findById(id: string) {
    const [row] = await this.db.select().from(t).where(eq(t.id, id)).limit(1)
    return row ? TimedDiscount.restore(row) : null
  }
  async list(
    filter: DiscountFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<TimedDiscount>> {
    const where: SQL | undefined = filter.state ? eq(t.state, filter.state) : undefined
    const [rows, totals] = await Promise.all([
      this.db
        .select()
        .from(t)
        .where(where)
        .orderBy(desc(t.startsAt), desc(t.id))
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(t).where(where),
    ])
    return {
      items: rows.map((row) => TimedDiscount.restore(row)),
      total: totals[0]?.total ?? 0,
      page: paging.page,
      pageSize: paging.pageSize,
    }
  }
  async listActive(): Promise<ActiveDiscount[]> {
    return this.db
      .select({ id: t.id, title: t.title, percent: t.percent, endsAt: t.endsAt })
      .from(t)
      .where(eq(t.state, 'active'))
      .orderBy(asc(t.endsAt), asc(t.id))
  }
  async delete(id: string) {
    const rows = await this.db
      .delete(t)
      .where(and(eq(t.id, id), inArray(t.state, ['scheduled', 'ended', 'cancelled'])))
      .returning({ id: t.id })
    return rows.length > 0
  }
  async hasOverlap(productIds: string[], startsAt: Date, endsAt: Date, exceptId?: string) {
    if (!productIds.length) return false
    const ids = sql.join(
      productIds.map((id) => sql`${id}::uuid`),
      sql`, `,
    )
    const rows = await this.db
      .select({ id: t.id })
      .from(t)
      .where(
        and(
          inArray(t.state, ['scheduled', 'active']),
          lt(t.startsAt, endsAt),
          gt(t.endsAt, startsAt),
          sql`${t.productIds} && ARRAY[${ids}]::uuid[]`,
          exceptId ? ne(t.id, exceptId) : undefined,
        ),
      )
      .limit(1)
    return rows.length > 0
  }
  async findDueToStart(now: Date, limit: number) {
    const rows = await this.db
      .select()
      .from(t)
      .where(and(eq(t.state, 'scheduled'), lte(t.startsAt, now)))
      .orderBy(asc(t.startsAt), asc(t.id))
      .limit(limit)
    return rows.map((row) => TimedDiscount.restore(row))
  }
  async findUnapplied(limit: number) {
    const rows = await this.db
      .select()
      .from(t)
      .where(and(eq(t.state, 'active'), isNull(t.appliedAt)))
      .orderBy(asc(t.startsAt), asc(t.id))
      .limit(limit)
    return rows.map((row) => TimedDiscount.restore(row))
  }
  async findDueToEnd(now: Date, limit: number) {
    const rows = await this.db
      .select()
      .from(t)
      .where(and(eq(t.state, 'active'), lte(t.endsAt, now)))
      .orderBy(asc(t.endsAt), asc(t.id))
      .limit(limit)
    return rows.map((row) => TimedDiscount.restore(row))
  }
  async claimStart(id: string, plan: DiscountPlanItem[], now: Date) {
    const rows = await this.db
      .update(t)
      .set({ state: 'active', plan, updatedAt: now })
      .where(and(eq(t.id, id), eq(t.state, 'scheduled')))
      .returning({ id: t.id })
    return rows.length > 0
  }
  async markApplied(id: string, now: Date) {
    await this.db
      .update(t)
      .set({ appliedAt: now, updatedAt: now })
      .where(and(eq(t.id, id), eq(t.state, 'active'), isNull(t.appliedAt)))
  }
  async markEnded(id: string, now: Date) {
    const rows = await this.db
      .update(t)
      .set({ state: 'ended', updatedAt: now })
      .where(and(eq(t.id, id), inArray(t.state, ['scheduled', 'active'])))
      .returning({ id: t.id })
    return rows.length > 0
  }
  async markCancelled(id: string, now: Date) {
    const rows = await this.db
      .update(t)
      .set({ state: 'cancelled', updatedAt: now })
      .where(and(eq(t.id, id), inArray(t.state, ['scheduled', 'active'])))
      .returning({ id: t.id })
    return rows.length > 0
  }
}
