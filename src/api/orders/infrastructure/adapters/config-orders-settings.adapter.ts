import { Inject, Injectable } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'

import type { IOrdersSettings } from '../../application'

@Injectable()
export class ConfigOrdersSettings implements IOrdersSettings {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {}
  codEnabled(): boolean {
    return true
  }
  onlinePaymentEnabled(): boolean {
    return true
  }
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
  bestSellerDays(): number {
    return this.integer('ORDERS_BEST_SELLER_DAYS', 30, 1)
  }
  bestSellerTop(): number {
    return this.integer('ORDERS_BEST_SELLER_TOP', 12, 1)
  }
  bestSellerMinUnits(): number {
    return this.integer('ORDERS_BEST_SELLER_MIN_UNITS', 5, 1)
  }
  bestSellerIntervalSeconds(): number {
    return this.integer('ORDERS_BEST_SELLER_INTERVAL_SECONDS', 3600, 0)
  }
  private integer(key: string, fallback: number, min: number): number {
    const raw = this.raw(key)
    if (raw === undefined) return fallback
    const value = Number(raw)
    return Number.isInteger(value) && value >= min ? value : fallback
  }
  private raw(key: string) {
    const value = this.config.getOptional(key)
    return value?.trim() || undefined
  }
}
