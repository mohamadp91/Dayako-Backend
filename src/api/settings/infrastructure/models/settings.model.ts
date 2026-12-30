import { jsonb, pgTable, uuid, varchar } from 'drizzle-orm/pg-core'

import { timestamptz } from '../../../../common/db/timestamps'

export const settingsEntries = pgTable('settings_entries', {
  key: varchar('key', { length: 80 }).primaryKey(),
  value: jsonb('value').$type<number | boolean>().notNull(),
  updatedBy: uuid('updated_by'),
  updatedAt: timestamptz('updated_at').notNull().defaultNow(),
})
