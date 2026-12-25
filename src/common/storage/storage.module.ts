import { Module } from '@nestjs/common'

import { type AppConfig, type ConfigProvider, requireSecret } from '@common/configuration'

import { APP_CONFIG, CONFIG_PROVIDER, FILE_STORAGE } from '../di/common.tokens'
import type { IFileStorage } from './file-storage.interface'
import { MemoryFileStorage } from './memory-file.storage'
import { S3FileStorage } from './s3-file.storage'

@Module({
  providers: [
    {
      provide: FILE_STORAGE,
      inject: [APP_CONFIG, CONFIG_PROVIDER],
      useFactory: (config: AppConfig, settings: ConfigProvider): IFileStorage => {
        if (config.storageDriver === 'memory') return new MemoryFileStorage()
        if (!config.s3) throw new Error('S3_ENDPOINT is required when STORAGE_DRIVER is s3')
        return new S3FileStorage(config.s3, {
          accessKeyId: requireSecret(settings, 'S3_ACCESS_KEY_ID'),
          secretAccessKey: requireSecret(settings, 'S3_SECRET_ACCESS_KEY'),
        })
      },
    },
  ],
  exports: [FILE_STORAGE],
})
export class StorageModule {}
