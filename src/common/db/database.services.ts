import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common'
import { sql } from 'drizzle-orm'

import { APP_LOGGER_SERVICE, DATABASE, DATABASE_CLIENT } from '@common/di'
import type { ILogger } from '@common/logger'

import type { Database, DatabaseHandle, IDatabaseHealth } from './types'

@Injectable()
export class DatabaseHealthService implements IDatabaseHealth {
  constructor(
    @Inject(DATABASE) private readonly db: Database,
    @Inject(APP_LOGGER_SERVICE) private readonly logger: ILogger,
  ) {}

  async ping(): Promise<boolean> {
    try {
      await Promise.race([
        this.db.execute(sql`select 1`),
        new Promise((_resolve, reject) => {
          setTimeout(() => reject(new Error('Database ping timed out')), 2_000).unref()
        }),
      ])
      return true
    } catch (err) {
      this.logger.warn('The database did not answer the health check', {
        module: 'DatabaseHealthService',
        operation: 'ping',
        event: 'db.ping',
        err,
      })
      return false
    }
  }
}

@Injectable()
export class DatabaseShutdownService implements OnApplicationShutdown {
  constructor(
    @Inject(DATABASE_CLIENT) private readonly handle: DatabaseHandle,
    @Inject(APP_LOGGER_SERVICE) private readonly logger: ILogger,
  ) {}

  async onApplicationShutdown(): Promise<void> {
    await this.handle.close()
    this.logger.info('Database connection closed', {
      module: 'Database',
      operation: 'shutdown',
      event: 'db.close',
    })
  }
}
