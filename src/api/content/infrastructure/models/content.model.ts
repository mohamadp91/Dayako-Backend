import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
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
import { BLOCK_KINDS, MESSAGE_STATUSES, MESSAGE_TOPICS } from '../../domain/value-objects/content'

export const blockKindEnum = pgEnum('content_block_kind', BLOCK_KINDS)
export const messageStatusEnum = pgEnum('content_message_status', MESSAGE_STATUSES)
export const messageTopicEnum = pgEnum('content_message_topic', MESSAGE_TOPICS)
export const contentHomeBlocks = pgTable(
  'content_home_blocks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    kind: blockKindEnum('kind').notNull(),
    title: varchar('title', { length: 200 }),
    body: text('body'),
    linkUrl: varchar('link_url', { length: 300 }),
    linkLabel: varchar('link_label', { length: 60 }),
    imageKey: varchar('image_key', { length: 200 }),
    position: integer('position').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    startsAt: timestamptz('starts_at'),
    endsAt: timestamptz('ends_at'),
    ...commonTimestamps,
  },
  (t) => [
    index('content_home_blocks_kind_idx').on(t.kind, t.isActive, t.position),
    uniqueIndex('content_home_blocks_image_uq').on(t.imageKey),
    check('content_home_blocks_position_chk', sql`${t.position} between 0 and 9999`),
  ],
)
export const contentPages = pgTable(
  'content_pages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: varchar('slug', { length: 80 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    body: text('body').notNull(),
    metaDescription: varchar('meta_description', { length: 300 }),
    isPublished: boolean('is_published').notNull().default(false),
    ...commonTimestamps,
  },
  (t) => [uniqueIndex('content_pages_slug_uq').on(t.slug)],
)
export const contentContactMessages = pgTable(
  'content_contact_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 80 }).notNull(),
    mobile: varchar('mobile', { length: 11 }),
    email: varchar('email', { length: 160 }),
    topic: messageTopicEnum('topic').notNull(),
    orderCode: varchar('order_code', { length: 20 }),
    message: text('message').notNull(),
    status: messageStatusEnum('status').notNull().default('new'),
    adminNote: varchar('admin_note', { length: 500 }),
    handledBy: uuid('handled_by'),
    handledAt: timestamptz('handled_at'),
    ...commonTimestamps,
  },
  (t) => [
    index('content_contact_messages_status_idx').on(t.status, t.createdAt.desc()),
    index('content_contact_messages_created_idx').on(t.createdAt.desc()),
  ],
)
