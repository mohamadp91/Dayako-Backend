import { index, integer, pgTable, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core'

// Relative import on purpose: drizzle-kit loads this file without path aliases.
import { commonTimestamps, timestamptz } from '../../../../common/db/timestamps'

export const sessionOtpChallenges = pgTable(
  'session_otp_challenges',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    mobile: varchar('mobile', { length: 11 }).notNull(),
    codeHash: varchar('code_hash', { length: 64 }).notNull(),
    attempts: integer('attempts').notNull().default(0),
    maxAttempts: integer('max_attempts').notNull(),
    expiresAt: timestamptz('expires_at').notNull(),
    consumedAt: timestamptz('consumed_at'),
    createdAt: timestamptz('created_at').notNull().defaultNow(),
  },
  (t) => [index('session_otp_challenges_mobile_created_at_idx').on(t.mobile, t.createdAt.desc())],
)

export const sessionSessions = pgTable(
  'session_sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull(),
    userAgent: varchar('user_agent', { length: 255 }),
    expiresAt: timestamptz('expires_at').notNull(),
    revokedAt: timestamptz('revoked_at'),
    lastUsedAt: timestamptz('last_used_at'),
    ...commonTimestamps,
  },
  (t) => [index('session_sessions_user_idx').on(t.userId)],
)

export const sessionRefreshTokens = pgTable(
  'session_refresh_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => sessionSessions.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 64 }).notNull(),
    expiresAt: timestamptz('expires_at').notNull(),
    usedAt: timestamptz('used_at'),
    createdAt: timestamptz('created_at').notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('session_refresh_tokens_hash_uq').on(t.tokenHash),
    index('session_refresh_tokens_session_idx').on(t.sessionId),
  ],
)
