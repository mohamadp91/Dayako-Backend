import { Inject, Injectable } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'

import type { IReviewsSettings } from '../../application'

@Injectable()
export class ConfigReviewsSettings implements IReviewsSettings {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {}
  autoPublish(): boolean {
    const raw = this.config.getOptional('REVIEWS_AUTO_PUBLISH')?.trim().toLowerCase()
    if (raw === undefined || raw === '') return true
    if (['false', '0', 'no', 'off'].includes(raw)) return false
    return true
  }
  maxPhotoBytes(): number {
    return this.positive('REVIEWS_MAX_PHOTO_BYTES', 5 * 1024 * 1024)
  }
  uploadUrlTtlSeconds(): number {
    return this.positive('REVIEWS_UPLOAD_URL_TTL_SECONDS', 300)
  }
  private positive(key: string, fallback: number): number {
    const raw = this.config.getOptional(key)?.trim()
    if (!raw) return fallback
    const value = Number(raw)
    return Number.isInteger(value) && value > 0 ? value : fallback
  }
}
