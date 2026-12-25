import { Inject, Injectable } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'

import type { ICatalogSettings } from '../../application'

const DEFAULT_MAX_IMAGE_BYTES = 5 * 1024 * 1024
const DEFAULT_UPLOAD_URL_TTL_SECONDS = 300
const DEFAULT_POPULAR_MIN_FAVORITES = 10

@Injectable()
export class ConfigCatalogSettings implements ICatalogSettings {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {}

  maxImageBytes(): number {
    return this.positive('CATALOG_MAX_IMAGE_BYTES', DEFAULT_MAX_IMAGE_BYTES)
  }

  uploadUrlTtlSeconds(): number {
    return this.positive('CATALOG_UPLOAD_URL_TTL_SECONDS', DEFAULT_UPLOAD_URL_TTL_SECONDS)
  }

  popularMinFavorites(): number {
    const raw = this.config.getOptional('CATALOG_POPULAR_MIN_FAVORITES')
    if (!raw?.trim()) return DEFAULT_POPULAR_MIN_FAVORITES
    const value = Number(raw)
    return Number.isInteger(value) && value >= 0 ? value : DEFAULT_POPULAR_MIN_FAVORITES
  }

  private positive(key: string, fallback: number): number {
    const value = Number(this.config.getOptional(key))
    return Number.isInteger(value) && value > 0 ? value : fallback
  }
}
