import type { AddressSnapshot, OrderProduct, ShipmentInfo, ShippingQuote } from '../../domain'

export interface IProductCatalog {
  lookup(ids: string[]): Promise<OrderProduct[]>
  reserve(orderId: string, items: { productId: string; quantity: number }[]): Promise<void>
  release(orderId: string): Promise<void>
}
export interface IAddressBook {
  findOwned(userId: string, addressId: string): Promise<AddressSnapshot | null>
}
export interface IShippingService {
  quote(input: {
    destination: { province: string; city: string }
    itemsTotal: number
    itemCount: number
  }): Promise<ShippingQuote>
  createShipment(command: {
    orderId: string
    courierId: string
    trackingCode: string
    shippedAt: Date
  }): Promise<void>
  removeShipment(orderId: string): Promise<void>
  findShipment(orderId: string): Promise<ShipmentInfo | null>
}
export interface IOrdersSettings {
  paymentWindowMinutes(): number
  commissionRateBp(): number
  codePrefix(): string
  expiryIntervalSeconds(): number
}
