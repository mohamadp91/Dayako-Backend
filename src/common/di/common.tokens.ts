import type { AppConfig, ConfigProvider } from '@common/configuration'
import type { Database, DatabaseHandle, IDatabaseHealth } from '@common/db'
import type { ILogger } from '@common/logger'

import { createToken } from './token'

export const CONFIG_PROVIDER = createToken<ConfigProvider>('CONFIG_PROVIDER')
export const APP_CONFIG = createToken<AppConfig>('APP_CONFIG')
export const APP_LOGGER_SERVICE = createToken<ILogger>('APP_LOGGER_SERVICE')
export const DATABASE_CLIENT = createToken<DatabaseHandle>('DATABASE_CLIENT')
export const DATABASE = createToken<Database>('DATABASE')
export const DATABASE_HEALTH = createToken<IDatabaseHealth>('DATABASE_HEALTH')
