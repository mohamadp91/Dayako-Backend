import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

import { commonTimestamps, timestamptz } from '../../../../common/db/timestamps'
import { REVIEW_STATUSES } from '../../domain/value-objects/reviews'

export const reviewStatusEnum = pgEnum('reviews_review_status', REVIEW_STATUSES)
export const reviewsReviews = pgTable(
  'reviews_reviews',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id').notNull(),
    orderItemId: uuid('order_item_id').notNull(),
    orderId: uuid('order_id').notNull(),
    userId: uuid('user_id').notNull(),
    productName: varchar('product_name', { length: 200 }).notNull(),
    authorName: varchar('author_name', { length: 80 }),
    rating: integer('rating').notNull(),
    title: varchar('title', { length: 120 }),
    body: text('body'),
    photoKeys: jsonb('photo_keys').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    status: reviewStatusEnum('status').notNull(),
    moderationNote: varchar('moderation_note', { length: 200 }),
    moderatedBy: uuid('moderated_by'),
    moderatedAt: timestamptz('moderated_at'),
    helpfulCount: integer('helpful_count').notNull().default(0),
    reportCount: integer('report_count').notNull().default(0),
    replyBody: text('reply_body'),
    repliedBy: uuid('replied_by'),
    repliedAt: timestamptz('replied_at'),
    publishedAt: timestamptz('published_at'),
    ...commonTimestamps,
  },
  (t) => [
    uniqueIndex('reviews_reviews_order_item_uq').on(t.orderItemId),
    index('reviews_reviews_product_idx').on(t.productId, t.status, t.publishedAt.desc()),
    index('reviews_reviews_queue_idx').on(t.status, t.createdAt),
    index('reviews_reviews_user_idx').on(t.userId, t.createdAt.desc()),
    index('reviews_reviews_reported_idx').on(t.reportCount),
    check('reviews_reviews_rating_chk', sql`${t.rating} between 1 and 5`),
  ],
)
export const reviewsVotes = pgTable(
  'reviews_votes',
  {
    reviewId: uuid('review_id')
      .notNull()
      .references(() => reviewsReviews.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull(),
    createdAt: commonTimestamps.createdAt,
  },
  (t) => [primaryKey({ columns: [t.reviewId, t.userId] })],
)
export const reviewsReports = pgTable(
  'reviews_reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reviewId: uuid('review_id')
      .notNull()
      .references(() => reviewsReviews.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull(),
    reason: varchar('reason', { length: 200 }).notNull(),
    createdAt: commonTimestamps.createdAt,
    resolvedAt: timestamptz('resolved_at'),
  },
  (t) => [
    uniqueIndex('reviews_reports_review_user_uq').on(t.reviewId, t.userId),
    index('reviews_reports_open_idx').on(t.reviewId, t.resolvedAt),
  ],
)
