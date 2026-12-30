import { Inject, Injectable } from '@nestjs/common'

import { type ISettingsReader, SETTINGS_READER } from '@api/settings/application'

import type { IOrdersSettings } from '../../application'
import { ConfigOrdersSettings } from './config-orders-settings.adapter'

@Injectable()
export class SettingsOrdersSettings implements IOrdersSettings {
  constructor(
    @Inject(ConfigOrdersSettings) private readonly base: ConfigOrdersSettings,
    @Inject(SETTINGS_READER) private readonly settings: ISettingsReader,
  ) {}

  paymentWindowMinutes(): number {
    return this.settings.getNumber('orders.paymentWindowMinutes')
  }
  commissionRateBp(): number {
    return Math.round(this.settings.getNumber('commission.percent') * 100)
  }
  codEnabled(): boolean {
    return this.settings.getBoolean('orders.codEnabled')
  }
  onlinePaymentEnabled(): boolean {
    return this.settings.getBoolean('orders.onlinePaymentEnabled')
  }
  bestSellerDays(): number {
    return this.settings.getNumber('orders.bestSellerDays')
  }
  bestSellerTop(): number {
    return this.settings.getNumber('orders.bestSellerTop')
  }
  bestSellerMinUnits(): number {
    return this.settings.getNumber('orders.bestSellerMinUnits')
  }
  codePrefix(): string {
    return this.base.codePrefix()
  }
  expiryIntervalSeconds(): number {
    return this.base.expiryIntervalSeconds()
  }
  bestSellerIntervalSeconds(): number {
    return this.base.bestSellerIntervalSeconds()
  }
}
