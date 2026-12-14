import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm'
import { sql } from 'drizzle-orm'
import { drizzle as drizzlePglite, type PgliteDatabase } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { drizzle as drizzlePostgres } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

import type { DatabaseConfig, NodeEnv } from '@common/configuration'
import type { ILogger } from '@common/logger'

import type { DatabaseHandle } from './types'

async function migratePglite(db: PgliteDatabase, logger: ILogger): Promise<void> {
  const folder = join(process.cwd(), 'drizzle', 'migrations')
  if (!existsSync(join(folder, 'meta', '_journal.json'))) {
    logger.info('No migrations to apply', {
      module: 'Database',
      operation: 'migrate',
      event: 'db.migrate',
    })
    return
  }
  await migrate(db, { migrationsFolder: folder })
  logger.info('Migrations applied', {
    module: 'Database',
    operation: 'migrate',
    event: 'db.migrate',
  })
}

async function open(
  config: DatabaseConfig,
  nodeEnv: NodeEnv,
  logger: ILogger,
): Promise<DatabaseHandle> {
  switch (config.engine) {
    case 'postgres': {
      const client = postgres({
        host: config.host,
        port: config.port,
        database: config.name,
        username: config.username,
        password: config.password,
        max: config.poolMax,
        idle_timeout: 20,
        connect_timeout: 10,
        ssl: config.ssl
          ? {
              ca: readFileSync(config.ssl.caPath),
              cert: readFileSync(config.ssl.certPath),
              key: readFileSync(config.ssl.keyPath),
              rejectUnauthorized: true,
            }
          : undefined,
      })
      return {
        engine: 'postgres',
        db: drizzlePostgres({ client, casing: 'snake_case' }),
        close: () => client.end({ timeout: 5 }),
      }
    }
    case 'pglite': {
      const client = await PGlite.create({ dataDir: config.dataDir, extensions: { pg_trgm } })
      const db = drizzlePglite({ client, casing: 'snake_case' })
      if (nodeEnv !== 'production') await migratePglite(db, logger)
      return { engine: 'pglite', db, close: () => client.close() }
    }
    default: {
      const unreachable: never = config
      throw new Error(`Unsupported database engine: ${JSON.stringify(unreachable)}`)
    }
  }
}

export async function createDatabaseHandle(
  config: DatabaseConfig,
  nodeEnv: NodeEnv,
  logger: ILogger,
): Promise<DatabaseHandle> {
  const startedAt = Date.now()
  const handle = await open(config, nodeEnv, logger)
  try {
    await handle.db.execute(sql`select 1`)
  } catch (err) {
    await handle.close().catch(() => undefined)
    logger.error('Cannot connect to the database', {
      module: 'Database',
      operation: 'startup',
      event: 'db.connect',
      err,
    })
    throw err
  }
  logger.info('Connected to the database', {
    module: 'Database',
    operation: 'startup',
    event: 'db.connect',
    durationMs: Date.now() - startedAt,
    data: { engine: config.engine },
  })
  return handle
}
