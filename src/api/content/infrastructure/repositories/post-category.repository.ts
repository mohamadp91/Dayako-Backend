import { Inject, Injectable } from '@nestjs/common'
import { asc, eq } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import { type IPostCategoryRepository, PostCategory } from '../../domain'
import * as schema from '../models'

const c = schema.contentPostCategories
@Injectable()
export class PostCategoryRepository implements IPostCategoryRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async save(category: PostCategory): Promise<void> {
    const p = category.toProps()
    await this.db
      .insert(c)
      .values(p)
      .onConflictDoUpdate({
        target: c.id,
        set: { name: p.name, position: p.position, isActive: p.isActive, updatedAt: p.updatedAt },
      })
  }
  async findById(id: string): Promise<PostCategory | null> {
    const [row] = await this.db.select().from(c).where(eq(c.id, id)).limit(1)
    return row ? PostCategory.restore(row) : null
  }
  async findBySlug(slug: string): Promise<PostCategory | null> {
    const [row] = await this.db.select().from(c).where(eq(c.slug, slug)).limit(1)
    return row ? PostCategory.restore(row) : null
  }
  async list(filter: { activeOnly: boolean }): Promise<PostCategory[]> {
    return (
      await this.db
        .select()
        .from(c)
        .where(filter.activeOnly ? eq(c.isActive, true) : undefined)
        .orderBy(asc(c.position), asc(c.name), asc(c.id))
    ).map(PostCategory.restore)
  }
  async delete(id: string): Promise<boolean> {
    return (await this.db.delete(c).where(eq(c.id, id)).returning({ id: c.id })).length > 0
  }
}
