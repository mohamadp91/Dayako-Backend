import { Inject, Injectable } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'

import type { IContentSettings } from '../../application'

const DEFAULT_MAX_IMAGE_BYTES = 5 * 1024 * 1024
const DEFAULT_UPLOAD_URL_TTL_SECONDS = 300
@Injectable()
export class ConfigContentSettings implements IContentSettings {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {}
  maxImageBytes(): number {
    return this.positive('CONTENT_MAX_IMAGE_BYTES', DEFAULT_MAX_IMAGE_BYTES)
  }
  uploadUrlTtlSeconds(): number {
    return this.positive('CONTENT_UPLOAD_URL_TTL_SECONDS', DEFAULT_UPLOAD_URL_TTL_SECONDS)
  }
  private positive(key: string, fallback: number): number {
    const raw = this.config.getOptional(key)?.trim()
    if (!raw) return fallback
    const value = Number(raw)
    return Number.isInteger(value) && value > 0 ? value : fallback
  }
}
