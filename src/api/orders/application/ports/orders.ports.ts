import type { AddressSnapshot, OrderProduct, ShipmentInfo, ShippingQuote } from '../../domain'

export interface IProductCatalog {
  lookup(ids: string[]): Promise<OrderProduct[]>
  reserve(orderId: string, items: { productId: string; quantity: number }[]): Promise<void>
  release(orderId: string): Promise<void>
  /** The sales job's result: exactly these products carry the automatic best-seller label. */
  setAutoBestSellers(productIds: string[]): Promise<void>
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
  /** How far back sales count. */
  bestSellerDays(): number
  /** How many products can carry the label at most. */
  bestSellerTop(): number
  /** A product needs at least this many units sold to carry it. */
  bestSellerMinUnits(): number
  /** 0 turns the job off. */
  bestSellerIntervalSeconds(): number
  /** The shop can switch cash on delivery off. */
  codEnabled(): boolean
  /** Only new orders are affected when online payment is switched off. */
  onlinePaymentEnabled(): boolean
}

export interface CouponQuote {
  couponId: string
  code: string
  discount: number
}

export interface ICouponService {
  quote(input: { code: string; userId: string; itemsTotal: number }): Promise<CouponQuote>
  redeem(input: {
    couponId: string
    userId: string
    orderId: string
    itemsTotal: number
    discount: number
  }): Promise<void>
  release(orderId: string): Promise<void>
}
