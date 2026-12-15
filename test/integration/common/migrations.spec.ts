import { describe, expect, it, jest } from '@jest/globals'
import { sql } from 'drizzle-orm'

import { createDatabaseHandle } from '@common/db'
import type { ILogger } from '@common/logger'

const logger: ILogger = { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() }

describe('Database: migrations on PGlite (integration)', () => {
  it('applies every migration and creates the expected tables', async () => {
    const handle = await createDatabaseHandle({ engine: 'pglite' }, 'test', logger)
    const result = (await handle.db.execute(
      sql`select table_name from information_schema.tables where table_schema = 'public'`,
    )) as unknown as { rows: Array<{ table_name: string }> }
    expect(result.rows.map((row) => row.table_name)).toEqual(
      expect.arrayContaining([
        'users_accounts',
        'users_addresses',
        'session_otp_challenges',
        'session_sessions',
        'session_refresh_tokens',
      ]),
    )
    await handle.close()
  })
})
