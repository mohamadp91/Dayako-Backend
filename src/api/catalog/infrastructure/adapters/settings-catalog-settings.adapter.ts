import { Inject, Injectable } from '@nestjs/common'

import { type ISettingsReader, SETTINGS_READER } from '@api/settings/application'

import type { ICatalogSettings } from '../../application'
import { ConfigCatalogSettings } from './config-catalog-settings.adapter'

@Injectable()
export class SettingsCatalogSettings implements ICatalogSettings {
  constructor(
    @Inject(ConfigCatalogSettings) private readonly base: ConfigCatalogSettings,
    @Inject(SETTINGS_READER) private readonly settings: ISettingsReader,
  ) {}

  maxImageBytes(): number {
    return this.base.maxImageBytes()
  }
  uploadUrlTtlSeconds(): number {
    return this.base.uploadUrlTtlSeconds()
  }
  popularMinFavorites(): number {
    return this.settings.getNumber('catalog.popularMinFavorites')
  }
}
