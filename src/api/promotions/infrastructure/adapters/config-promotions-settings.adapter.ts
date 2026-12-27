import { Inject, Injectable } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'

import type { IPromotionsSettings } from '../../application'
@Injectable()
export class ConfigPromotionsSettings implements IPromotionsSettings {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {}
  intervalSeconds() {
    const raw = this.config.getOptional('PROMOTIONS_INTERVAL_SECONDS')?.trim()
    if (!raw) return 30
    const value = Number(raw)
    return Number.isInteger(value) && value >= 0 ? value : 30
  }
}
