import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, eq, inArray, sql } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import type { CartLimits, CartLine, ICartRepository } from '../../domain'
import * as schema from '../models'

const c = schema.ordersCarts
const ci = schema.ordersCartItems
type Db = Database<typeof schema>
type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]
@Injectable()
export class CartRepository implements ICartRepository {
  constructor(@Inject(DATABASE) private readonly db: Db) {}
  lines(userId: string): Promise<CartLine[]> {
    return this.db
      .select({ productId: ci.productId, quantity: ci.quantity })
      .from(ci)
      .innerJoin(c, eq(c.id, ci.cartId))
      .where(eq(c.userId, userId))
      .orderBy(asc(ci.createdAt), asc(ci.id))
  }
  async add(
    userId: string,
    productId: string,
    delta: number,
    limits: CartLimits,
  ): Promise<'ok' | 'limit'> {
    return this.db.transaction(async (tx) => {
      const cartId = await this.ensureCart(tx, userId)
      if (await this.isFull(tx, cartId, productId, limits)) return 'limit'
      await tx
        .insert(ci)
        .values({ cartId, productId, quantity: Math.min(delta, limits.maxQuantity) })
        .onConflictDoUpdate({
          target: [ci.cartId, ci.productId],
          set: { quantity: sql`least(${ci.quantity} + ${delta}, ${limits.maxQuantity})` },
        })
      return 'ok'
    })
  }
  async set(
    userId: string,
    productId: string,
    quantity: number,
    limits: CartLimits,
  ): Promise<'ok' | 'limit'> {
    return this.db.transaction(async (tx) => {
      const cartId = await this.ensureCart(tx, userId)
      if (await this.isFull(tx, cartId, productId, limits)) return 'limit'
      await tx
        .insert(ci)
        .values({ cartId, productId, quantity: Math.min(quantity, limits.maxQuantity) })
        .onConflictDoUpdate({
          target: [ci.cartId, ci.productId],
          set: { quantity: Math.min(quantity, limits.maxQuantity) },
        })
      return 'ok'
    })
  }
  async remove(userId: string, productId: string) {
    await this.db
      .delete(ci)
      .where(
        and(
          eq(ci.productId, productId),
          inArray(ci.cartId, this.db.select({ id: c.id }).from(c).where(eq(c.userId, userId))),
        ),
      )
  }
  async clear(userId: string) {
    await this.db
      .delete(ci)
      .where(inArray(ci.cartId, this.db.select({ id: c.id }).from(c).where(eq(c.userId, userId))))
  }
  private async ensureCart(tx: Tx, userId: string) {
    const [row] = await tx
      .insert(c)
      .values({ userId })
      .onConflictDoUpdate({ target: c.userId, set: { updatedAt: new Date() } })
      .returning({ id: c.id })
    if (!row) throw new Error('The cart could not be created')
    return row.id
  }
  private async isFull(tx: Tx, cartId: string, productId: string, limits: CartLimits) {
    const [existing] = await tx
      .select({ id: ci.id })
      .from(ci)
      .where(and(eq(ci.cartId, cartId), eq(ci.productId, productId)))
      .limit(1)
    if (existing) return false
    const [held] = await tx.select({ total: count() }).from(ci).where(eq(ci.cartId, cartId))
    return (held?.total ?? 0) >= limits.maxDistinct
  }
}
