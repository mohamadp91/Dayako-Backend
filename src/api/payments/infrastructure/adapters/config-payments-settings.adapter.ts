import { Inject, Injectable } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'

import type { IPaymentsSettings } from '../../application'

const DEFAULT_CALLBACK_URL = 'http://localhost:3000/api/v1/payments/callback',
  DEFAULT_RECONCILE_INTERVAL_SECONDS = 60
@Injectable()
export class ConfigPaymentsSettings implements IPaymentsSettings {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {}
  callbackUrl() {
    return this.config.getOptional('PAYMENTS_CALLBACK_URL')?.trim() || DEFAULT_CALLBACK_URL
  }
  reconcileIntervalSeconds() {
    const raw = this.config.getOptional('PAYMENTS_RECONCILE_INTERVAL_SECONDS')?.trim()
    if (!raw) return DEFAULT_RECONCILE_INTERVAL_SECONDS
    const value = Number(raw)
    return Number.isInteger(value) && value >= 0 ? value : DEFAULT_RECONCILE_INTERVAL_SECONDS
  }
}
