import type { PriceUpdate, ProductPrice } from '../../domain'
export interface ICatalogPrices {
  getPrices(ids: string[]): Promise<ProductPrice[]>
  setPrices(changes: PriceUpdate[]): Promise<string[]>
}
export interface IPromotionsSettings {
  intervalSeconds(): number
}
