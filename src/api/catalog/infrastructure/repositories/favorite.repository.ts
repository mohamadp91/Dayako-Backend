import { Inject, Injectable } from '@nestjs/common'
import { and, count, eq, sql } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import type { FavoriteAdd, IFavoriteRepository } from '../../domain'
import * as schema from '../models'

const f = schema.catalogFavorites
const p = schema.catalogProducts

@Injectable()
export class FavoriteRepository implements IFavoriteRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async add(userId: string, productId: string, max: number): Promise<FavoriteAdd> {
    return this.db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ productId: f.productId })
        .from(f)
        .where(and(eq(f.userId, userId), eq(f.productId, productId)))
        .limit(1)
      if (existing) return 'exists'
      const [owned] = await tx.select({ total: count() }).from(f).where(eq(f.userId, userId))
      if ((owned?.total ?? 0) >= max) return 'limit'
      const inserted = await tx
        .insert(f)
        .values({ userId, productId })
        .onConflictDoNothing()
        .returning({ productId: f.productId })
      if (inserted.length === 0) return 'exists'
      await tx
        .update(p)
        .set({ favoriteCount: sql`${p.favoriteCount} + 1` })
        .where(eq(p.id, productId))
      return 'added'
    })
  }

  async remove(userId: string, productId: string): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const removed = await tx
        .delete(f)
        .where(and(eq(f.userId, userId), eq(f.productId, productId)))
        .returning({ productId: f.productId })
      if (removed.length === 0) return false
      await tx
        .update(p)
        .set({ favoriteCount: sql`greatest(${p.favoriteCount} - 1, 0)` })
        .where(eq(p.id, productId))
      return true
    })
  }
}
