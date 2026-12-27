import { Inject, Injectable } from '@nestjs/common'
import { and, count, desc, eq, isNull } from 'drizzle-orm'

import type { Database } from '@common/db'
import { isUniqueViolation } from '@common/db/errors'
import { DATABASE } from '@common/di'

import {
  evaluateCoupon,
  type IRedemptionRepository,
  type Paged,
  type RedeemInput,
  type RedeemResult,
  type RedemptionProps,
} from '../../domain'
import * as schema from '../models'

const c = schema.promotionsCoupons,
  r = schema.promotionsCouponRedemptions
type Db = Database<typeof schema>
type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]
async function counts(tx: Tx, couponId: string, userId: string) {
  const [all, mine] = await Promise.all([
    tx
      .select({ n: count() })
      .from(r)
      .where(and(eq(r.couponId, couponId), isNull(r.releasedAt))),
    tx
      .select({ n: count() })
      .from(r)
      .where(and(eq(r.couponId, couponId), eq(r.userId, userId), isNull(r.releasedAt))),
  ])
  return { total: all[0]?.n ?? 0, byUser: mine[0]?.n ?? 0 }
}
@Injectable()
export class RedemptionRepository implements IRedemptionRepository {
  constructor(@Inject(DATABASE) private readonly db: Db) {}
  async redeem(input: RedeemInput): Promise<RedeemResult> {
    try {
      return await this.db.transaction(async (tx): Promise<RedeemResult> => {
        const [coupon] = await tx.select().from(c).where(eq(c.id, input.couponId)).for('update')
        if (!coupon) return { kind: 'rejected', reason: 'inactive' }
        const [existing] = await tx
          .select({ releasedAt: r.releasedAt })
          .from(r)
          .where(eq(r.orderId, input.orderId))
          .limit(1)
        if (existing) return existing.releasedAt ? { kind: 'released' } : { kind: 'ok' }
        const verdict = evaluateCoupon(
          coupon,
          await counts(tx, input.couponId, input.userId),
          input.itemsTotal,
          new Date(),
        )
        if (verdict.kind === 'rejected') return verdict
        if (verdict.discount !== input.discount) return { kind: 'rejected', reason: 'inactive' }
        await tx.insert(r).values({
          couponId: input.couponId,
          userId: input.userId,
          orderId: input.orderId,
          discountAmount: input.discount,
        })
        return { kind: 'ok' }
      })
    } catch (error) {
      if (isUniqueViolation(error)) return { kind: 'ok' }
      throw error
    }
  }
  async release(orderId: string) {
    await this.db
      .update(r)
      .set({ releasedAt: new Date() })
      .where(and(eq(r.orderId, orderId), isNull(r.releasedAt)))
  }
  async list(
    couponId: string,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<RedemptionProps>> {
    const [items, totals] = await Promise.all([
      this.db
        .select()
        .from(r)
        .where(eq(r.couponId, couponId))
        .orderBy(desc(r.createdAt), desc(r.id))
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(r).where(eq(r.couponId, couponId)),
    ])
    return { items, total: totals[0]?.total ?? 0, page: paging.page, pageSize: paging.pageSize }
  }
}
