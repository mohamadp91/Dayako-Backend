import { Inject, Injectable } from '@nestjs/common'
import { and, count, desc, eq, getTableColumns, ilike, isNull, ne, or, type SQL } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import {
  type IPostRepository,
  type Paged,
  Post,
  type PostFilter,
  type PostView,
} from '../../domain'
import * as schema from '../models'

const p = schema.contentPosts
const c = schema.contentPostCategories
const escapeLike = (value: string): string => value.replace(/[\\%_]/g, '\\$&')
const viewFields = {
  post: getTableColumns(p),
  categoryId: c.id,
  categorySlug: c.slug,
  categoryName: c.name,
}
type ViewRow = {
  post: ReturnType<Post['toProps']>
  categoryId: string | null
  categorySlug: string | null
  categoryName: string | null
}
const toView = (row: ViewRow): PostView => ({
  post: row.post,
  category:
    row.categoryId && row.categorySlug && row.categoryName
      ? { id: row.categoryId, slug: row.categorySlug, name: row.categoryName }
      : null,
})
const visible = (): SQL =>
  and(eq(p.status, 'published'), or(isNull(c.id), eq(c.isActive, true))) as SQL
@Injectable()
export class PostRepository implements IPostRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async save(post: Post): Promise<void> {
    const v = post.toProps()
    await this.db
      .insert(p)
      .values(v)
      .onConflictDoUpdate({
        target: p.id,
        set: {
          title: v.title,
          excerpt: v.excerpt,
          body: v.body,
          metaDescription: v.metaDescription,
          coverImageKey: v.coverImageKey,
          categoryId: v.categoryId,
          status: v.status,
          publishedAt: v.publishedAt,
          updatedAt: v.updatedAt,
        },
      })
  }
  async findById(id: string): Promise<Post | null> {
    const [row] = await this.db.select().from(p).where(eq(p.id, id)).limit(1)
    return row ? Post.restore(row) : null
  }
  async delete(id: string): Promise<boolean> {
    return (await this.db.delete(p).where(eq(p.id, id)).returning({ id: p.id })).length > 0
  }
  async getView(
    key: { id: string } | { slug: string },
    options: { publicOnly: boolean },
  ): Promise<PostView | null> {
    const match = 'id' in key ? eq(p.id, key.id) : eq(p.slug, key.slug)
    const [row] = await this.db
      .select(viewFields)
      .from(p)
      .leftJoin(c, eq(c.id, p.categoryId))
      .where(options.publicOnly ? and(match, visible()) : match)
      .limit(1)
    return row ? toView(row) : null
  }
  async list(
    filter: PostFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<PostView>> {
    const conditions: SQL[] = []
    if (filter.publicOnly) conditions.push(visible())
    if (filter.status) conditions.push(eq(p.status, filter.status))
    if (filter.categoryId) conditions.push(eq(p.categoryId, filter.categoryId))
    if (filter.q) conditions.push(ilike(p.title, `%${escapeLike(filter.q)}%`))
    const where = conditions.length ? and(...conditions) : undefined
    const order = filter.publicOnly
      ? [desc(p.publishedAt), desc(p.id)]
      : [desc(p.createdAt), desc(p.id)]
    const [rows, totals] = await Promise.all([
      this.db
        .select(viewFields)
        .from(p)
        .leftJoin(c, eq(c.id, p.categoryId))
        .where(where)
        .orderBy(...order)
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(p).leftJoin(c, eq(c.id, p.categoryId)).where(where),
    ])
    return {
      items: rows.map(toView),
      total: totals[0]?.total ?? 0,
      page: paging.page,
      pageSize: paging.pageSize,
    }
  }
  async imageKeyInUse(key: string, exceptId?: string): Promise<boolean> {
    return (
      (
        await this.db
          .select({ id: p.id })
          .from(p)
          .where(and(eq(p.coverImageKey, key), exceptId ? ne(p.id, exceptId) : undefined))
          .limit(1)
      ).length > 0
    )
  }
}
