import { Inject, Injectable } from '@nestjs/common'
import {
  and,
  count,
  desc,
  eq,
  getTableColumns,
  ilike,
  isNull,
  or,
  type SQL,
  sql,
} from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import {
  Coupon,
  type CouponFilter,
  type CouponListItem,
  type CouponUsage,
  type ICouponRepository,
  type Paged,
} from '../../domain'
import * as schema from '../models'

const c = schema.promotionsCoupons,
  r = schema.promotionsCouponRedemptions
const escapeLike = (value: string) => value.replace(/[\\%_]/g, '\\$&')
const viewFields = {
  ...getTableColumns(c),
  usedCount:
    sql<number>`(select count(*)::int from promotions_coupon_redemptions x where x.coupon_id = "promotions_coupons"."id" and x.released_at is null)`.as(
      'used_count',
    ),
}
@Injectable()
export class CouponRepository implements ICouponRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async save(coupon: Coupon) {
    const p = coupon.toProps()
    await this.db
      .insert(c)
      .values(p)
      .onConflictDoUpdate({
        target: c.id,
        set: {
          title: p.title,
          type: p.type,
          value: p.value,
          maxDiscount: p.maxDiscount,
          minOrderTotal: p.minOrderTotal,
          startsAt: p.startsAt,
          endsAt: p.endsAt,
          usageLimit: p.usageLimit,
          perUserLimit: p.perUserLimit,
          isActive: p.isActive,
          updatedAt: p.updatedAt,
        },
      })
  }
  async findById(id: string) {
    const [row] = await this.db.select().from(c).where(eq(c.id, id)).limit(1)
    return row ? Coupon.restore(row) : null
  }
  async findByCode(code: string) {
    const [row] = await this.db.select().from(c).where(eq(c.code, code)).limit(1)
    return row ? Coupon.restore(row) : null
  }
  async getView(id: string): Promise<CouponListItem | null> {
    const [row] = await this.db.select(viewFields).from(c).where(eq(c.id, id)).limit(1)
    return row ?? null
  }
  async list(
    filter: CouponFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<CouponListItem>> {
    const conditions: SQL[] = []
    if (filter.isActive !== undefined) conditions.push(eq(c.isActive, filter.isActive))
    if (filter.q) {
      const pattern = `%${escapeLike(filter.q)}%`
      conditions.push(or(ilike(c.code, pattern), ilike(c.title, pattern)) as SQL)
    }
    const where = conditions.length ? and(...conditions) : undefined
    const [rows, totals] = await Promise.all([
      this.db
        .select(viewFields)
        .from(c)
        .where(where)
        .orderBy(desc(c.createdAt), desc(c.id))
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(c).where(where),
    ])
    return {
      items: rows,
      total: totals[0]?.total ?? 0,
      page: paging.page,
      pageSize: paging.pageSize,
    }
  }
  async usage(couponId: string, userId: string): Promise<CouponUsage> {
    const [all, mine] = await Promise.all([
      this.db
        .select({ n: count() })
        .from(r)
        .where(and(eq(r.couponId, couponId), isNull(r.releasedAt))),
      this.db
        .select({ n: count() })
        .from(r)
        .where(and(eq(r.couponId, couponId), eq(r.userId, userId), isNull(r.releasedAt))),
    ])
    return { total: all[0]?.n ?? 0, byUser: mine[0]?.n ?? 0 }
  }
  async delete(id: string) {
    const rows = await this.db.delete(c).where(eq(c.id, id)).returning({ id: c.id })
    return rows.length > 0
  }
}
