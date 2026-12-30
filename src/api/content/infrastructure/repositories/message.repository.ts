import { Inject, Injectable } from '@nestjs/common'
import { and, count, desc, eq, ilike, or, type SQL } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import {
  ContactMessage,
  type IMessageRepository,
  type MessageFilter,
  type Paged,
} from '../../domain'
import * as schema from '../models'

const m = schema.contentContactMessages
const escapeLike = (value: string): string => value.replace(/[\\%_]/g, '\\$&')
@Injectable()
export class MessageRepository implements IMessageRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async save(message: ContactMessage): Promise<void> {
    const p = message.toProps()
    await this.db
      .insert(m)
      .values(p)
      .onConflictDoUpdate({
        target: m.id,
        set: {
          status: p.status,
          adminNote: p.adminNote,
          handledBy: p.handledBy,
          handledAt: p.handledAt,
          updatedAt: p.updatedAt,
        },
      })
  }
  async findById(id: string): Promise<ContactMessage | null> {
    const [row] = await this.db.select().from(m).where(eq(m.id, id)).limit(1)
    return row ? ContactMessage.restore(row) : null
  }
  async delete(id: string): Promise<boolean> {
    return (await this.db.delete(m).where(eq(m.id, id)).returning({ id: m.id })).length > 0
  }
  async list(
    filter: MessageFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<ContactMessage>> {
    const conditions: SQL[] = []
    if (filter.status) conditions.push(eq(m.status, filter.status))
    if (filter.topic) conditions.push(eq(m.topic, filter.topic))
    if (filter.q) {
      const term = `%${escapeLike(filter.q)}%`
      conditions.push(
        or(
          ilike(m.name, term),
          ilike(m.mobile, term),
          ilike(m.email, term),
          ilike(m.orderCode, term),
        ) as SQL,
      )
    }
    const where = conditions.length ? and(...conditions) : undefined
    const [rows, totals] = await Promise.all([
      this.db
        .select()
        .from(m)
        .where(where)
        .orderBy(desc(m.createdAt), desc(m.id))
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(m).where(where),
    ])
    return {
      items: rows.map(ContactMessage.restore),
      total: totals[0]?.total ?? 0,
      page: paging.page,
      pageSize: paging.pageSize,
    }
  }
  async countNew(): Promise<number> {
    const [row] = await this.db.select({ total: count() }).from(m).where(eq(m.status, 'new'))
    return row?.total ?? 0
  }
}
