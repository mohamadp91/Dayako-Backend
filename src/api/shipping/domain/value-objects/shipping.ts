export const TRACKING_PLACEHOLDER = '{code}'

export interface CourierProps {
  id: string
  name: string
  trackingUrlTemplate: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface ShipmentProps {
  id: string
  orderId: string
  courierId: string
  trackingCode: string
  shippedAt: Date
  createdAt: Date
}

export interface ShippingDestination {
  province: string
  city: string
}
export interface ShippingQuoteInput {
  destination: ShippingDestination
  itemsTotal: number
  itemCount: number
}
export interface ShippingQuote {
  fee: number
  codAvailable: boolean
}
export interface ShipmentInfo {
  courierName: string
  trackingCode: string
  trackingUrl: string | null
  shippedAt: Date
}

export const trackingUrlOf = (template: string | null, code: string): string | null =>
  template ? template.replace(TRACKING_PLACEHOLDER, encodeURIComponent(code)) : null

const normalizeName = (value: string): string =>
  value
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200c\u200d]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
export const isTehranCity = (city: string): boolean => normalizeName(city) === 'تهران'
