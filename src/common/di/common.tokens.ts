import type { AppConfig, ConfigProvider } from '@common/configuration'
import type { Database, DatabaseHandle, IDatabaseHealth } from '@common/db'
import type { ILogger } from '@common/logger'
import type { IHashGenerator, ITokenService } from '@common/security'
import type { ISmsSender } from '@common/sender'
import type { IFileStorage } from '@common/storage'

import { createToken } from './token'

export const CONFIG_PROVIDER = createToken<ConfigProvider>('CONFIG_PROVIDER')
export const APP_CONFIG = createToken<AppConfig>('APP_CONFIG')
export const APP_LOGGER_SERVICE = createToken<ILogger>('APP_LOGGER_SERVICE')
export const DATABASE_CLIENT = createToken<DatabaseHandle>('DATABASE_CLIENT')
export const DATABASE = createToken<Database>('DATABASE')
export const DATABASE_HEALTH = createToken<IDatabaseHealth>('DATABASE_HEALTH')
export const SMS_SENDER = createToken<ISmsSender>('SMS_SENDER')
export const FILE_STORAGE = createToken<IFileStorage>('FILE_STORAGE')
export const HASH_GENERATOR = createToken<IHashGenerator>('HASH_GENERATOR')
export const TOKEN_SERVICE = createToken<ITokenService>('TOKEN_SERVICE')
