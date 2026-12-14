import { Module } from '@nestjs/common'

import type { AppConfig } from '@common/configuration'
import {
  APP_CONFIG,
  APP_LOGGER_SERVICE,
  DATABASE,
  DATABASE_CLIENT,
  DATABASE_HEALTH,
} from '@common/di'
import type { ILogger } from '@common/logger'

import { DatabaseHealthService, DatabaseShutdownService } from './database.services'
import { createDatabaseHandle } from './database-handle'
import type { Database, DatabaseHandle } from './types'

@Module({
  providers: [
    {
      provide: DATABASE_CLIENT,
      inject: [APP_CONFIG, APP_LOGGER_SERVICE],
      useFactory: (config: AppConfig, logger: ILogger) =>
        createDatabaseHandle(config.database, config.nodeEnv, logger),
    },
    {
      provide: DATABASE,
      inject: [DATABASE_CLIENT],
      useFactory: (handle: DatabaseHandle): Database => handle.db,
    },
    { provide: DATABASE_HEALTH, useClass: DatabaseHealthService },
    DatabaseShutdownService,
  ],
  exports: [DATABASE, DATABASE_HEALTH],
})
export class DatabaseModule {}
