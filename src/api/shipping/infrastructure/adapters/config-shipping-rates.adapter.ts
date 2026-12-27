import { Inject, Injectable } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'

import type { IShippingRates } from '../../application'
import { isTehranCity, type ShippingQuote, type ShippingQuoteInput } from '../../domain'

@Injectable()
export class ConfigShippingRates implements IShippingRates {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {}
  async quote(input: ShippingQuoteInput): Promise<ShippingQuote> {
    const tehran = isTehranCity(input.destination.city)
    const threshold = this.amount('SHIPPING_FREE_OVER', 0)
    const fee =
      threshold > 0 && input.itemsTotal >= threshold
        ? 0
        : this.amount(
            tehran ? 'SHIPPING_TEHRAN_FEE' : 'SHIPPING_OTHER_FEE',
            tehran ? 50_000 : 120_000,
          )
    return { fee, codAvailable: tehran }
  }
  private amount(key: string, fallback: number): number {
    const raw = this.config.getOptional(key)
    if (!raw?.trim()) return fallback
    const value = Number(raw)
    return Number.isInteger(value) && value >= 0 ? value : fallback
  }
}
