import { describe, expect, it, jest } from '@jest/globals'
import { sql } from 'drizzle-orm'

import { createDatabaseHandle } from '@common/db'
import type { ILogger } from '@common/logger'

const logger: ILogger = { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() }
type Rows = { rows: Array<Record<string, unknown>> }

describe('Database: PGlite connection layer (integration)', () => {
  it('opens an in-memory database, round-trips a query and closes it', async () => {
    const handle = await createDatabaseHandle({ engine: 'pglite' }, 'test', logger)
    const result = (await handle.db.execute(sql`select 1 as one`)) as unknown as Rows
    expect(result.rows[0]).toEqual({ one: 1 })
    await handle.close()
  })

  it('has the pg_trgm extension available', async () => {
    const handle = await createDatabaseHandle({ engine: 'pglite' }, 'test', logger)
    await handle.db.execute(sql`create extension if not exists pg_trgm`)
    const result = (await handle.db.execute(
      sql`select show_trgm('abc') as trigrams`,
    )) as unknown as Rows
    expect(result.rows[0]?.trigrams).toBeDefined()
    await handle.close()
  })
})
