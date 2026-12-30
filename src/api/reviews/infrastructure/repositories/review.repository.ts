import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, desc, eq, gt, inArray, isNull, type SQL, sql } from 'drizzle-orm'

import type { Database } from '@common/db'
import { isUniqueViolation } from '@common/db/errors'
import { DATABASE } from '@common/di'

import {
  type AdminReviewFilter,
  type IReviewRepository,
  type Paged,
  type PublicReviewQuery,
  type RatingSummary,
  Review,
  type ReviewProps,
  summarizeRatings,
  type VoteResult,
} from '../../domain'
import * as schema from '../models'

const r = schema.reviewsReviews
const v = schema.reviewsVotes
const x = schema.reviewsReports
type Paging = { page: number; pageSize: number }

@Injectable()
export class ReviewRepository implements IReviewRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async create(review: Review): Promise<'created' | 'duplicate'> {
    try {
      await this.db.insert(r).values(review.toProps())
      return 'created'
    } catch (error) {
      if (isUniqueViolation(error)) return 'duplicate'
      throw error
    }
  }
  async save(review: Review): Promise<void> {
    const p = review.toProps()
    await this.db
      .update(r)
      .set({
        rating: p.rating,
        title: p.title,
        body: p.body,
        status: p.status,
        moderationNote: p.moderationNote,
        moderatedBy: p.moderatedBy,
        moderatedAt: p.moderatedAt,
        replyBody: p.replyBody,
        repliedBy: p.repliedBy,
        repliedAt: p.repliedAt,
        publishedAt: p.publishedAt,
        updatedAt: p.updatedAt,
      })
      .where(eq(r.id, p.id))
  }
  async findById(id: string): Promise<Review | null> {
    const [row] = await this.db.select().from(r).where(eq(r.id, id)).limit(1)
    return row ? Review.restore(row) : null
  }
  async findByOrderItemId(orderItemId: string): Promise<Review | null> {
    const [row] = await this.db.select().from(r).where(eq(r.orderItemId, orderItemId)).limit(1)
    return row ? Review.restore(row) : null
  }
  async delete(id: string): Promise<boolean> {
    return (await this.db.delete(r).where(eq(r.id, id)).returning({ id: r.id })).length > 0
  }
  async listPublished(
    productId: string,
    query: PublicReviewQuery,
    paging: Paging,
  ): Promise<Paged<ReviewProps>> {
    const where = and(
      eq(r.productId, productId),
      eq(r.status, 'published'),
      query.rating ? eq(r.rating, query.rating) : undefined,
    )
    const order =
      query.sort === 'helpful'
        ? [desc(r.helpfulCount), desc(r.publishedAt), desc(r.id)]
        : [desc(r.publishedAt), desc(r.id)]
    return this.page(where, order, paging)
  }
  async summary(productId: string): Promise<RatingSummary> {
    const rows = await this.db
      .select({ rating: r.rating, n: count() })
      .from(r)
      .where(and(eq(r.productId, productId), eq(r.status, 'published')))
      .groupBy(r.rating)
    return summarizeRatings(rows)
  }
  listByUser(userId: string, paging: Paging): Promise<Paged<ReviewProps>> {
    return this.page(eq(r.userId, userId), [desc(r.createdAt), desc(r.id)], paging)
  }
  async listAdmin(filter: AdminReviewFilter, paging: Paging): Promise<Paged<ReviewProps>> {
    const conditions: SQL[] = []
    if (filter.status) conditions.push(eq(r.status, filter.status))
    if (filter.reported) conditions.push(gt(r.reportCount, 0))
    if (filter.productId) conditions.push(eq(r.productId, filter.productId))
    const order =
      filter.status === 'pending'
        ? [asc(r.createdAt), asc(r.id)]
        : filter.reported
          ? [desc(r.reportCount), desc(r.createdAt), desc(r.id)]
          : [desc(r.createdAt), desc(r.id)]
    return this.page(conditions.length ? and(...conditions) : undefined, order, paging)
  }
  async reviewedItemIds(userId: string, orderItemIds: string[]): Promise<Set<string>> {
    if (!orderItemIds.length) return new Set()
    const rows = await this.db
      .select({ id: r.orderItemId })
      .from(r)
      .where(and(eq(r.userId, userId), inArray(r.orderItemId, orderItemIds)))
    return new Set(rows.map((row) => row.id))
  }
  async addVote(reviewId: string, userId: string): Promise<VoteResult> {
    return this.db.transaction(async (tx) => {
      const inserted = await tx
        .insert(v)
        .values({ reviewId, userId })
        .onConflictDoNothing()
        .returning({ userId: v.userId })
      if (!inserted.length) return 'exists'
      await tx
        .update(r)
        .set({ helpfulCount: sql`${r.helpfulCount} + 1` })
        .where(eq(r.id, reviewId))
      return 'added'
    })
  }
  async removeVote(reviewId: string, userId: string): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const removed = await tx
        .delete(v)
        .where(and(eq(v.reviewId, reviewId), eq(v.userId, userId)))
        .returning({ userId: v.userId })
      if (!removed.length) return false
      await tx
        .update(r)
        .set({ helpfulCount: sql`greatest(${r.helpfulCount} - 1, 0)` })
        .where(eq(r.id, reviewId))
      return true
    })
  }
  async addReport(reviewId: string, userId: string, reason: string): Promise<VoteResult> {
    return this.db.transaction(async (tx) => {
      const inserted = await tx
        .insert(x)
        .values({ reviewId, userId, reason })
        .onConflictDoNothing()
        .returning({ id: x.id })
      if (!inserted.length) return 'exists'
      await tx
        .update(r)
        .set({ reportCount: sql`${r.reportCount} + 1` })
        .where(eq(r.id, reviewId))
      return 'added'
    })
  }
  async dismissReports(reviewId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx
        .update(x)
        .set({ resolvedAt: new Date() })
        .where(and(eq(x.reviewId, reviewId), isNull(x.resolvedAt)))
      await tx.update(r).set({ reportCount: 0 }).where(eq(r.id, reviewId))
    })
  }
  async queueCounts(): Promise<{ pending: number; reported: number }> {
    const [pending, reported] = await Promise.all([
      this.db.select({ n: count() }).from(r).where(eq(r.status, 'pending')),
      this.db.select({ n: count() }).from(r).where(gt(r.reportCount, 0)),
    ])
    return { pending: pending[0]?.n ?? 0, reported: reported[0]?.n ?? 0 }
  }
  private async page(
    where: SQL | undefined,
    order: SQL[],
    paging: Paging,
  ): Promise<Paged<ReviewProps>> {
    const [rows, totals] = await Promise.all([
      this.db
        .select()
        .from(r)
        .where(where)
        .orderBy(...order)
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(r).where(where),
    ])
    return {
      items: rows,
      total: totals[0]?.total ?? 0,
      page: paging.page,
      pageSize: paging.pageSize,
    }
  }
}
