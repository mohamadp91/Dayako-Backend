import { Inject, Injectable } from '@nestjs/common'
import { and, count, desc, eq, ilike, like, or, type SQL } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import { type IUserRepository, type Paged, User, type UserListFilter } from '../../domain'
import * as schema from '../models'

const u = schema.usersAccounts

const escapeLike = (value: string): string => value.replace(/[\\%_]/g, '\\$&')

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async findById(id: string): Promise<User | null> {
    const [row] = await this.db.select().from(u).where(eq(u.id, id)).limit(1)
    return row ? User.restore(row) : null
  }

  async findByMobile(mobile: string): Promise<User | null> {
    const [row] = await this.db.select().from(u).where(eq(u.mobile, mobile)).limit(1)
    return row ? User.restore(row) : null
  }

  async insertIfAbsent(user: User): Promise<boolean> {
    const rows = await this.db
      .insert(u)
      .values(user.toProps())
      .onConflictDoNothing({ target: u.mobile })
      .returning({ id: u.id })
    return rows.length > 0
  }

  async save(user: User): Promise<void> {
    const p = user.toProps()
    await this.db
      .insert(u)
      .values(p)
      .onConflictDoUpdate({
        target: u.id,
        // never id, mobile or createdAt
        set: {
          firstName: p.firstName,
          lastName: p.lastName,
          role: p.role,
          status: p.status,
          internalNote: p.internalNote,
          lastLoginAt: p.lastLoginAt,
          updatedAt: p.updatedAt,
        },
      })
  }

  async hasActiveAdmin(): Promise<boolean> {
    const rows = await this.db
      .select({ id: u.id })
      .from(u)
      .where(and(eq(u.role, 'admin'), eq(u.status, 'active')))
      .limit(1)
    return rows.length > 0
  }

  async list(
    filter: UserListFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<User>> {
    const conditions: SQL[] = []
    if (filter.status) conditions.push(eq(u.status, filter.status))
    if (filter.role) conditions.push(eq(u.role, filter.role))
    if (filter.q) {
      const pattern = `%${escapeLike(filter.q)}%`
      const search = or(
        like(u.mobile, pattern),
        ilike(u.firstName, pattern),
        ilike(u.lastName, pattern),
      )
      if (search) conditions.push(search)
    }
    const where = conditions.length > 0 ? and(...conditions) : undefined

    const [rows, [totals]] = await Promise.all([
      this.db
        .select()
        .from(u)
        .where(where)
        .orderBy(desc(u.createdAt), desc(u.id))
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(u).where(where),
    ])
    return {
      items: rows.map((row) => User.restore(row)),
      total: totals?.total ?? 0,
      page: paging.page,
      pageSize: paging.pageSize,
    }
  }
}
