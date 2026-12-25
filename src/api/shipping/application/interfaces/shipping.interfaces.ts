import type {
  Courier,
  CourierInput,
  ShipmentInfo,
  ShippingQuote,
  ShippingQuoteInput,
} from '../../domain'

export interface IListCouriers {
  execute(filter: { activeOnly: boolean }): Promise<Courier[]>
}
export interface ICreateCourier {
  execute(command: CourierInput): Promise<Courier>
}
export interface IUpdateCourier {
  execute(id: string, command: Partial<CourierInput>): Promise<Courier>
}
export interface IDeleteCourier {
  execute(id: string): Promise<void>
}
export interface IQuoteShipping {
  execute(input: ShippingQuoteInput): Promise<ShippingQuote>
}
export interface ICreateShipment {
  execute(command: {
    orderId: string
    courierId: string
    trackingCode: string
    shippedAt: Date
  }): Promise<void>
}
export interface IRemoveShipment {
  execute(orderId: string): Promise<void>
}
export interface IFindShipment {
  execute(orderId: string): Promise<ShipmentInfo | null>
}
