import { sql } from 'drizzle-orm'
import { boolean, index, pgEnum, pgTable, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core'

// Relative imports on purpose: drizzle-kit loads this file without path aliases,
// and the domain barrel would drag Nest into the tool.
import { commonTimestamps, timestamptz } from '../../../../common/db/timestamps'
import { USER_ROLES, USER_STATUSES } from '../../domain/value-objects/users'

export const userRoleEnum = pgEnum('users_role', USER_ROLES)
export const userStatusEnum = pgEnum('users_status', USER_STATUSES)

export const usersAccounts = pgTable(
  'users_accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    mobile: varchar('mobile', { length: 11 }).notNull(),
    firstName: varchar('first_name', { length: 50 }),
    lastName: varchar('last_name', { length: 50 }),
    role: userRoleEnum('role').notNull().default('customer'),
    status: userStatusEnum('status').notNull().default('active'),
    internalNote: varchar('internal_note', { length: 1000 }),
    lastLoginAt: timestamptz('last_login_at'),
    ...commonTimestamps,
  },
  (t) => [
    uniqueIndex('users_accounts_mobile_uq').on(t.mobile),
    index('users_accounts_created_at_idx').on(t.createdAt.desc(), t.id.desc()),
  ],
)

export const usersAddresses = pgTable(
  'users_addresses',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => usersAccounts.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 30 }).notNull(),
    recipientName: varchar('recipient_name', { length: 80 }).notNull(),
    recipientMobile: varchar('recipient_mobile', { length: 11 }).notNull(),
    province: varchar('province', { length: 40 }).notNull(),
    city: varchar('city', { length: 40 }).notNull(),
    addressLine: varchar('address_line', { length: 300 }).notNull(),
    postalCode: varchar('postal_code', { length: 10 }).notNull(),
    isDefault: boolean('is_default').notNull().default(false),
    ...commonTimestamps,
  },
  (t) => [
    index('users_addresses_user_idx').on(t.userId),
    uniqueIndex('users_addresses_one_default').on(t.userId).where(sql`${t.isDefault}`),
  ],
)
