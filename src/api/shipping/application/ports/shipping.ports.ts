import type { ShippingQuote, ShippingQuoteInput } from '../../domain'

export interface IShippingRates {
  quote(input: ShippingQuoteInput): Promise<ShippingQuote>
}
