import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, desc, eq, ne } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import { Address, type IAddressRepository } from '../../domain'
import * as schema from '../models'

const a = schema.usersAddresses

@Injectable()
export class AddressRepository implements IAddressRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async findById(id: string): Promise<Address | null> {
    const [row] = await this.db.select().from(a).where(eq(a.id, id)).limit(1)
    return row ? Address.restore(row) : null
  }

  async listByUser(userId: string): Promise<Address[]> {
    const rows = await this.db
      .select()
      .from(a)
      .where(eq(a.userId, userId))
      .orderBy(desc(a.isDefault), asc(a.createdAt), asc(a.id))
    return rows.map((row) => Address.restore(row))
  }

  async countByUser(userId: string): Promise<number> {
    const [row] = await this.db.select({ total: count() }).from(a).where(eq(a.userId, userId))
    return row?.total ?? 0
  }

  async save(address: Address): Promise<void> {
    const p = address.toProps()
    await this.db.transaction(async (tx) => {
      if (p.isDefault) {
        await tx
          .update(a)
          .set({ isDefault: false })
          .where(and(eq(a.userId, p.userId), ne(a.id, p.id), eq(a.isDefault, true)))
      }
      await tx
        .insert(a)
        .values(p)
        .onConflictDoUpdate({
          target: a.id,
          set: {
            title: p.title,
            recipientName: p.recipientName,
            recipientMobile: p.recipientMobile,
            province: p.province,
            city: p.city,
            addressLine: p.addressLine,
            postalCode: p.postalCode,
            isDefault: p.isDefault,
            updatedAt: p.updatedAt,
          },
        })
    })
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const rows = await this.db
      .delete(a)
      .where(and(eq(a.id, id), eq(a.userId, userId)))
      .returning({ id: a.id })
    return rows.length > 0
  }
}
