import { Inject, Injectable } from '@nestjs/common'
import { asc, eq } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import { Category, type ICategoryRepository, type ListFilter } from '../../domain'
import * as schema from '../models'

const c = schema.catalogCategories

@Injectable()
export class CategoryRepository implements ICategoryRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async findById(id: string): Promise<Category | null> {
    const [row] = await this.db.select().from(c).where(eq(c.id, id)).limit(1)
    return row ? Category.restore(row) : null
  }

  async findBySlug(slug: string): Promise<Category | null> {
    const [row] = await this.db.select().from(c).where(eq(c.slug, slug)).limit(1)
    return row ? Category.restore(row) : null
  }

  async list(filter: ListFilter): Promise<Category[]> {
    const rows = await this.db
      .select()
      .from(c)
      .where(filter.activeOnly ? eq(c.isActive, true) : undefined)
      .orderBy(asc(c.position), asc(c.name), asc(c.id))
    return rows.map((row) => Category.restore(row))
  }

  async hasChildren(id: string): Promise<boolean> {
    const rows = await this.db.select({ id: c.id }).from(c).where(eq(c.parentId, id)).limit(1)
    return rows.length > 0
  }

  async save(category: Category): Promise<void> {
    const p = category.toProps()
    await this.db
      .insert(c)
      .values(p)
      .onConflictDoUpdate({
        target: c.id,
        set: {
          parentId: p.parentId,
          slug: p.slug,
          name: p.name,
          imageKey: p.imageKey,
          position: p.position,
          isActive: p.isActive,
          updatedAt: p.updatedAt,
        },
      })
  }

  async delete(id: string): Promise<boolean> {
    const rows = await this.db.delete(c).where(eq(c.id, id)).returning({ id: c.id })
    return rows.length > 0
  }
}
