import { Inject, Injectable } from '@nestjs/common'

import { type ISettingsReader, SETTINGS_READER } from '@api/settings/application'

import type { IShippingRates } from '../../application'
import { isTehranCity, type ShippingQuote, type ShippingQuoteInput } from '../../domain'

@Injectable()
export class SettingsShippingRates implements IShippingRates {
  constructor(@Inject(SETTINGS_READER) private readonly settings: ISettingsReader) {}

  async quote(input: ShippingQuoteInput): Promise<ShippingQuote> {
    const tehran = isTehranCity(input.destination.city)
    const freeOver = this.settings.getNumber('shipping.freeOver')
    const free = freeOver > 0 && input.itemsTotal >= freeOver
    const fee = free
      ? 0
      : tehran
        ? this.settings.getNumber('shipping.tehranFee')
        : this.settings.getNumber('shipping.otherFee')
    return { fee, codAvailable: tehran }
  }
}
