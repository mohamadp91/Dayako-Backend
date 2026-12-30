import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, eq, gt, inArray, isNull, lte, ne, or } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import { type BlockKind, ContentBlock, type IBlockRepository } from '../../domain'
import * as schema from '../models'

const b = schema.contentHomeBlocks
@Injectable()
export class BlockRepository implements IBlockRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async save(block: ContentBlock): Promise<void> {
    const p = block.toProps()
    await this.db
      .insert(b)
      .values(p)
      .onConflictDoUpdate({
        target: b.id,
        set: {
          title: p.title,
          body: p.body,
          linkUrl: p.linkUrl,
          linkLabel: p.linkLabel,
          imageKey: p.imageKey,
          position: p.position,
          isActive: p.isActive,
          startsAt: p.startsAt,
          endsAt: p.endsAt,
          updatedAt: p.updatedAt,
        },
      })
  }
  async findById(id: string): Promise<ContentBlock | null> {
    const [row] = await this.db.select().from(b).where(eq(b.id, id)).limit(1)
    return row ? ContentBlock.restore(row) : null
  }
  async delete(id: string): Promise<boolean> {
    return (await this.db.delete(b).where(eq(b.id, id)).returning({ id: b.id })).length > 0
  }
  async listAll(kind?: BlockKind): Promise<ContentBlock[]> {
    return (
      await this.db
        .select()
        .from(b)
        .where(kind ? eq(b.kind, kind) : undefined)
        .orderBy(asc(b.kind), asc(b.position), asc(b.createdAt), asc(b.id))
    ).map(ContentBlock.restore)
  }
  async listLive(kinds: BlockKind[], now: Date): Promise<ContentBlock[]> {
    if (!kinds.length) return []
    return (
      await this.db
        .select()
        .from(b)
        .where(
          and(
            inArray(b.kind, kinds),
            eq(b.isActive, true),
            or(isNull(b.startsAt), lte(b.startsAt, now)),
            or(isNull(b.endsAt), gt(b.endsAt, now)),
          ),
        )
        .orderBy(asc(b.position), asc(b.createdAt), asc(b.id))
    ).map(ContentBlock.restore)
  }
  async countByKind(kind: BlockKind): Promise<number> {
    const [row] = await this.db.select({ total: count() }).from(b).where(eq(b.kind, kind))
    return row?.total ?? 0
  }
  async imageKeyInUse(key: string, exceptId?: string): Promise<boolean> {
    return (
      (
        await this.db
          .select({ id: b.id })
          .from(b)
          .where(and(eq(b.imageKey, key), exceptId ? ne(b.id, exceptId) : undefined))
          .limit(1)
      ).length > 0
    )
  }
}
