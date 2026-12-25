import { Inject, Injectable } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'

import type { IOrdersSettings } from '../../application'

@Injectable()
export class ConfigOrdersSettings implements IOrdersSettings {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {}
  paymentWindowMinutes() {
    const n = Number(this.raw('ORDERS_PAYMENT_WINDOW_MINUTES'))
    return Number.isInteger(n) && n > 0 ? n : 30
  }
  commissionRateBp() {
    const n = Number(this.raw('COMMISSION_PERCENT'))
    const percent = Number.isFinite(n) && n >= 0 && n <= 100 ? n : 10
    return Math.round(percent * 100)
  }
  codePrefix() {
    const p = this.raw('ORDER_CODE_PREFIX')?.toUpperCase()
    return p && /^[A-Z0-9]{1,8}$/.test(p) ? p : 'DK'
  }
  expiryIntervalSeconds() {
    const raw = this.raw('ORDERS_EXPIRY_INTERVAL_SECONDS')
    if (raw === undefined) return 60
    const n = Number(raw)
    return Number.isInteger(n) && n >= 0 ? n : 60
  }
  private raw(key: string) {
    const value = this.config.getOptional(key)
    return value?.trim() || undefined
  }
}
