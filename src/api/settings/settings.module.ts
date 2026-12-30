import { Module } from '@nestjs/common'

import { DatabaseModule } from '@common/db'
import { StorageModule } from '@common/storage'

import { SETTINGS_READER } from './application'
import {
  CachedSettingsStore,
  INTEGRATIONS,
  IntegrationsAdapter,
  SETTINGS_REPOSITORY,
  SETTINGS_STORE,
  SettingsRepository,
  SettingsUseCaseProviders,
} from './infrastructure'
import { AdminSettingsController, PublicSettingsController } from './presentation'

@Module({
  imports: [DatabaseModule, StorageModule],
  controllers: [AdminSettingsController, PublicSettingsController],
  providers: [
    { provide: SETTINGS_REPOSITORY, useClass: SettingsRepository },
    CachedSettingsStore,
    { provide: SETTINGS_STORE, useExisting: CachedSettingsStore },
    { provide: SETTINGS_READER, useExisting: CachedSettingsStore },
    { provide: INTEGRATIONS, useClass: IntegrationsAdapter },
    ...SettingsUseCaseProviders,
  ],
  exports: [SETTINGS_READER],
})
export class SettingsModule {}
