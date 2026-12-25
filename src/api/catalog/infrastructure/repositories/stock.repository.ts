import { Inject, Injectable } from '@nestjs/common'
import { and, eq, gte, sql } from 'drizzle-orm'

import type { Database } from '@common/db'
import { isUniqueViolation } from '@common/db/errors'
import { DATABASE } from '@common/di'

import type { IStockRepository, ReserveResult, StockChange, StockItem } from '../../domain'
import * as schema from '../models'

const p = schema.catalogProducts
const r = schema.catalogStockReservations

class Abort {
  constructor(readonly result: ReserveResult) {}
}

@Injectable()
export class StockRepository implements IStockRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async adjust(productId: string, delta: number): Promise<StockChange> {
    const rows = await this.db
      .update(p)
      .set({ stock: sql`${p.stock} + ${delta}`, updatedAt: new Date() })
      .where(and(eq(p.id, productId), sql`${p.stock} + ${delta} >= 0`))
      .returning({ stock: p.stock })
    const [row] = rows
    if (row) return { kind: 'ok', stock: row.stock }
    const [exists] = await this.db.select({ id: p.id }).from(p).where(eq(p.id, productId)).limit(1)
    return exists ? { kind: 'insufficient' } : { kind: 'not_found' }
  }

  async set(productId: string, quantity: number): Promise<number | null> {
    const [row] = await this.db
      .update(p)
      .set({ stock: quantity, updatedAt: new Date() })
      .where(eq(p.id, productId))
      .returning({ stock: p.stock })
    return row ? row.stock : null
  }

  async reserve(orderId: string, items: StockItem[]): Promise<ReserveResult> {
    const ordered = [...items].sort((a, b) => a.productId.localeCompare(b.productId))
    try {
      return await this.db.transaction(async (tx): Promise<ReserveResult> => {
        const existing = await tx.select({ status: r.status }).from(r).where(eq(r.orderId, orderId))
        if (existing.length > 0) {
          return existing.some((row) => row.status === 'released')
            ? { kind: 'released' }
            : { kind: 'ok' }
        }
        for (const item of ordered) {
          const rows = await tx
            .update(p)
            .set({ stock: sql`${p.stock} - ${item.quantity}`, updatedAt: new Date() })
            .where(
              and(eq(p.id, item.productId), eq(p.status, 'published'), gte(p.stock, item.quantity)),
            )
            .returning({ id: p.id })
          if (rows.length === 0)
            throw new Abort({ kind: 'insufficient', productId: item.productId })
        }
        await tx.insert(r).values(
          ordered.map((item) => ({
            orderId,
            productId: item.productId,
            quantity: item.quantity,
            status: 'reserved' as const,
          })),
        )
        return { kind: 'ok' }
      })
    } catch (error) {
      if (error instanceof Abort) return error.result
      if (isUniqueViolation(error)) return { kind: 'ok' }
      throw error
    }
  }

  async release(orderId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      const released = await tx
        .update(r)
        .set({ status: 'released', releasedAt: new Date() })
        .where(and(eq(r.orderId, orderId), eq(r.status, 'reserved')))
        .returning({ productId: r.productId, quantity: r.quantity })
      for (const item of released) {
        await tx
          .update(p)
          .set({ stock: sql`${p.stock} + ${item.quantity}`, updatedAt: new Date() })
          .where(eq(p.id, item.productId))
      }
    })
  }
}
