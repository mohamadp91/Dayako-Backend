import { Inject, Injectable } from '@nestjs/common'
import { asc, eq } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import { Brand, type IBrandRepository, type ListFilter } from '../../domain'
import * as schema from '../models'

const b = schema.catalogBrands

@Injectable()
export class BrandRepository implements IBrandRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async findById(id: string): Promise<Brand | null> {
    const [row] = await this.db.select().from(b).where(eq(b.id, id)).limit(1)
    return row ? Brand.restore(row) : null
  }

  async findBySlug(slug: string): Promise<Brand | null> {
    const [row] = await this.db.select().from(b).where(eq(b.slug, slug)).limit(1)
    return row ? Brand.restore(row) : null
  }

  async list(filter: ListFilter): Promise<Brand[]> {
    const rows = await this.db
      .select()
      .from(b)
      .where(filter.activeOnly ? eq(b.isActive, true) : undefined)
      .orderBy(asc(b.position), asc(b.name), asc(b.id))
    return rows.map((row) => Brand.restore(row))
  }

  async save(brand: Brand): Promise<void> {
    const p = brand.toProps()
    await this.db
      .insert(b)
      .values(p)
      .onConflictDoUpdate({
        target: b.id,
        set: {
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
    const rows = await this.db.delete(b).where(eq(b.id, id)).returning({ id: b.id })
    return rows.length > 0
  }
}
