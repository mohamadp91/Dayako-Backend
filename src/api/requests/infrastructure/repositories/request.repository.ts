import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, desc, eq, ilike, or, type SQL, sql } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import {
  type IRequestRepository,
  type Paged,
  PartRequest,
  type ReplyProps,
  type RequestFilter,
  type RequestSummary,
  type RequestView,
} from '../../domain'
import * as schema from '../models'

const r = schema.requestsRequests
const rp = schema.requestsReplies

type Paging = { page: number; pageSize: number }

const OUTER_ID = sql.raw('"requests_requests"."id"')

const escapeLike = (value: string): string => value.replace(/[\\%_]/g, '\\$&')

const summaryFields = (includeInternal: boolean) => ({
  id: r.id,
  number: r.number,
  title: r.title,
  status: r.status,
  awaitingStaff: r.awaitingStaff,
  productId: r.productId,
  lastActivityAt: r.lastActivityAt,
  createdAt: r.createdAt,
  // A customer's count leaves out the team's private notes.
  replyCount: sql<number>`(
    select count(*)::int from requests_replies x
    where x.request_id = ${OUTER_ID}
    ${includeInternal ? sql`` : sql`and x.internal = false`}
  )`.as('reply_count'),
})

@Injectable()
export class RequestRepository implements IRequestRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async create(request: PartRequest, maxOpen: number): Promise<number | 'limit'> {
    const { number: _number, ...props } = request.toProps()
    return this.db.transaction(async (tx) => {
      // One customer sending several at once is counted one at a time.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${props.userId}))`)
      const [open] = await tx
        .select({ total: count() })
        .from(r)
        .where(
          and(eq(r.userId, props.userId), or(eq(r.status, 'open'), eq(r.status, 'in_progress'))),
        )
      if ((open?.total ?? 0) >= maxOpen) return 'limit'

      const [row] = await tx.insert(r).values(props).returning({ number: r.number })
      if (!row) throw new Error('The request could not be saved')
      return row.number
    })
  }

  async findById(id: string): Promise<PartRequest | null> {
    const [row] = await this.db.select().from(r).where(eq(r.id, id)).limit(1)
    return row ? PartRequest.restore(row) : null
  }

  async save(request: PartRequest): Promise<void> {
    const p = request.toProps()
    await this.db
      .update(r)
      .set({
        status: p.status,
        awaitingStaff: p.awaitingStaff,
        productId: p.productId,
        lastActivityAt: p.lastActivityAt,
        updatedAt: p.updatedAt,
      })
      .where(eq(r.id, p.id))
  }

  async addReply(reply: ReplyProps, request: PartRequest): Promise<void> {
    const p = request.toProps()
    await this.db.transaction(async (tx) => {
      await tx.insert(rp).values(reply)
      await tx
        .update(r)
        .set({
          status: p.status,
          awaitingStaff: p.awaitingStaff,
          lastActivityAt: p.lastActivityAt,
          updatedAt: p.updatedAt,
        })
        .where(eq(r.id, p.id))
    })
  }

  async countReplies(requestId: string): Promise<number> {
    const [row] = await this.db
      .select({ total: count() })
      .from(rp)
      .where(eq(rp.requestId, requestId))
    return row?.total ?? 0
  }

  async getView(id: string): Promise<RequestView | null> {
    const [row] = await this.db.select().from(r).where(eq(r.id, id)).limit(1)
    if (!row) return null
    const replies = await this.db
      .select({
        id: rp.id,
        requestId: rp.requestId,
        authorId: rp.authorId,
        authorRole: rp.authorRole,
        body: rp.body,
        internal: rp.internal,
        createdAt: rp.createdAt,
      })
      .from(rp)
      .where(eq(rp.requestId, id))
      .orderBy(asc(rp.createdAt), asc(rp.seq))
    return { request: row, replies }
  }

  async listForUser(userId: string, paging: Paging): Promise<Paged<RequestSummary>> {
    return this.page(eq(r.userId, userId), false, paging)
  }

  async listAdmin(filter: RequestFilter, paging: Paging): Promise<Paged<RequestSummary>> {
    const conditions: SQL[] = []
    if (filter.status) conditions.push(eq(r.status, filter.status))
    if (filter.awaitingStaff !== undefined)
      conditions.push(eq(r.awaitingStaff, filter.awaitingStaff))
    if (filter.q) {
      const digits = filter.q.replace(/\D/g, '')
      conditions.push(
        or(
          ilike(r.title, `%${escapeLike(filter.q)}%`),
          // RQ-1001 or 1001. Longer than nine digits cannot be a number that fits the column.
          digits.length > 0 && digits.length <= 9 ? eq(r.number, Number(digits)) : undefined,
        ) as SQL,
      )
    }
    return this.page(conditions.length > 0 ? and(...conditions) : undefined, true, paging)
  }

  async delete(id: string): Promise<boolean> {
    const rows = await this.db.delete(r).where(eq(r.id, id)).returning({ id: r.id })
    return rows.length > 0
  }

  async countAwaitingStaff(): Promise<number> {
    const [row] = await this.db
      .select({ total: count() })
      .from(r)
      .where(and(eq(r.awaitingStaff, true), or(eq(r.status, 'open'), eq(r.status, 'in_progress'))))
    return row?.total ?? 0
  }

  private async page(
    where: SQL | undefined,
    includeInternal: boolean,
    paging: Paging,
  ): Promise<Paged<RequestSummary>> {
    const [rows, totals] = await Promise.all([
      this.db
        .select(summaryFields(includeInternal))
        .from(r)
        .where(where)
        .orderBy(desc(r.lastActivityAt), desc(r.id))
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
