import { Inject, Injectable } from '@nestjs/common'
import { asc, eq } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import { ContentPage, type IPageRepository, type PageProps } from '../../domain'
import * as schema from '../models'

const p = schema.contentPages
@Injectable()
export class PageRepository implements IPageRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async save(page: ContentPage): Promise<void> {
    const v = page.toProps()
    await this.db
      .insert(p)
      .values(v)
      .onConflictDoUpdate({
        target: p.id,
        set: {
          title: v.title,
          body: v.body,
          metaDescription: v.metaDescription,
          isPublished: v.isPublished,
          updatedAt: v.updatedAt,
        },
      })
  }
  async findById(id: string): Promise<ContentPage | null> {
    const [row] = await this.db.select().from(p).where(eq(p.id, id)).limit(1)
    return row ? ContentPage.restore(row) : null
  }
  async findBySlug(slug: string): Promise<ContentPage | null> {
    const [row] = await this.db.select().from(p).where(eq(p.slug, slug)).limit(1)
    return row ? ContentPage.restore(row) : null
  }
  async delete(id: string): Promise<boolean> {
    return (await this.db.delete(p).where(eq(p.id, id)).returning({ id: p.id })).length > 0
  }
  async listAll(): Promise<ContentPage[]> {
    return (await this.db.select().from(p).orderBy(asc(p.slug))).map(ContentPage.restore)
  }
  listPublished(): Promise<Pick<PageProps, 'slug' | 'title'>[]> {
    return this.db
      .select({ slug: p.slug, title: p.title })
      .from(p)
      .where(eq(p.isPublished, true))
      .orderBy(asc(p.slug))
  }
}
