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

// Relative imports on purpose: drizzle-kit loads this file without path aliases.
import { commonTimestamps, timestamptz } from '../../../../common/db/timestamps'
import { REQUEST_STATUSES } from '../../domain/value-objects/requests'

export const requestStatusEnum = pgEnum('requests_request_status', REQUEST_STATUSES)
export const replyAuthorEnum = pgEnum('requests_reply_author', ['customer', 'staff'])

export const requestsRequests = pgTable(
  'requests_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    // The number people see (RQ-1001): the database hands them out one by one.
    number: integer('number').notNull().generatedAlwaysAsIdentity({ startWith: 1001 }),
    // The users and catalog features own these: plain uuids, no foreign keys across features.
    userId: uuid('user_id').notNull(),
    title: varchar('title', { length: 150 }).notNull(),
    description: text('description').notNull(),
    partNumber: varchar('part_number', { length: 80 }),
    vehicle: varchar('vehicle', { length: 120 }),
    quantity: integer('quantity').notNull().default(1),
    status: requestStatusEnum('status').notNull().default('open'),
    awaitingStaff: boolean('awaiting_staff').notNull().default(true),
    productId: uuid('product_id'),
    lastActivityAt: timestamptz('last_activity_at').notNull().defaultNow(),
    ...commonTimestamps,
  },
  (t) => [
    uniqueIndex('requests_requests_number_uq').on(t.number),
    index('requests_requests_user_idx').on(t.userId, t.createdAt.desc()),
    index('requests_requests_queue_idx').on(t.status, t.awaitingStaff, t.lastActivityAt.desc()),
    check('requests_requests_quantity_chk', sql`${t.quantity} between 1 and 100`),
  ],
)

export const requestsReplies = pgTable(
  'requests_replies',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    // Keeps messages written in the same moment in the order they were made.
    seq: integer('seq').notNull().generatedAlwaysAsIdentity(),
    requestId: uuid('request_id')
      .notNull()
      .references(() => requestsRequests.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id').notNull(),
    authorRole: replyAuthorEnum('author_role').notNull(),
    body: text('body').notNull(),
    internal: boolean('internal').notNull().default(false),
    createdAt: commonTimestamps.createdAt,
  },
  (t) => [index('requests_replies_request_idx').on(t.requestId, t.createdAt, t.seq)],
)
