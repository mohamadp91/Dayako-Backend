import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

import { commonTimestamps, timestamptz } from '../../../../common/db/timestamps'
import { POST_STATUSES } from '../../domain/value-objects/blog'

export const postStatusEnum = pgEnum('content_post_status', POST_STATUSES)
export const contentPostCategories = pgTable(
  'content_post_categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: varchar('slug', { length: 80 }).notNull(),
    name: varchar('name', { length: 80 }).notNull(),
    position: integer('position').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    ...commonTimestamps,
  },
  (t) => [uniqueIndex('content_post_categories_slug_uq').on(t.slug)],
)
export const contentPosts = pgTable(
  'content_posts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: varchar('slug', { length: 160 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    excerpt: varchar('excerpt', { length: 300 }),
    body: text('body').notNull(),
    metaDescription: varchar('meta_description', { length: 300 }),
    coverImageKey: varchar('cover_image_key', { length: 200 }),
    categoryId: uuid('category_id').references(() => contentPostCategories.id, {
      onDelete: 'restrict',
    }),
    status: postStatusEnum('status').notNull().default('draft'),
    publishedAt: timestamptz('published_at'),
    authorId: uuid('author_id').notNull(),
    ...commonTimestamps,
  },
  (t) => [
    uniqueIndex('content_posts_slug_uq').on(t.slug),
    uniqueIndex('content_posts_cover_uq').on(t.coverImageKey),
    index('content_posts_published_idx').on(t.status, t.publishedAt.desc(), t.id.desc()),
    index('content_posts_category_idx').on(t.categoryId),
    index('content_posts_created_idx').on(t.createdAt.desc(), t.id.desc()),
  ],
)
