/** A period of Tehran calendar days, written 2026-12-26, with both ends included. */
export interface DayRange {
  from: string
  to: string
}

export const MAX_RANGE_DAYS = 366
export const DEFAULT_RANGE_DAYS = 30
/** More rows than this are refused: narrow the period instead of building a huge file. */
export const EXPORT_ROW_LIMIT = 50_000
/** A product with this many left or fewer is "running low". */
export const LOW_STOCK_AT = 5

export type OrderCounts = Record<
  'pending_payment' | 'preparing' | 'shipped' | 'delivered' | 'cancelled',
  number
>

export interface SalesDay {
  /** A Tehran calendar day in ISO form; showing it as a Jalali date is the frontend's job. */
  date: string
  orders: number
  onlineOrders: number
  codOrders: number
  goods: number
  commission: number
}

export interface SalesReport {
  days: SalesDay[]
  totals: Omit<SalesDay, 'date'>
}

export interface TopProduct {
  productId: string
  name: string
  units: number
  goods: number
}

export interface LowStockProduct {
  id: string
  slug: string
  name: string
  stock: number
}

export interface CatalogSummary {
  published: number
  draft: number
  hidden: number
  outOfStock: number
  lowStock: LowStockProduct[]
}

/** Work that is waiting for someone on the team. */
export interface Queues {
  refundsWaiting: number
  reviewsPending: number
  reviewsReported: number
  requestsAwaiting: number
  newMessages: number
}

export interface Overview {
  range: DayRange
  sales: Omit<SalesDay, 'date'> & { averageGoods: number; days: SalesDay[] }
  orders: { byStatus: OrderCounts; toShip: number }
  topProducts: TopProduct[]
  catalog: CatalogSummary
  queues: Queues
}

export interface OrderExportRow {
  code: string
  createdAt: Date
  status: string
  paymentMethod: string
  paymentStatus: string
  itemsTotal: number
  discountTotal: number
  shippingFee: number
  total: number
  commission: number | null
  coupon: string | null
  province: string
  city: string
  paidAt: Date | null
  deliveredAt: Date | null
}

export interface ProductExportRow {
  sku: string
  partNumber: string | null
  name: string
  category: string
  brand: string | null
  price: number
  compareAtPrice: number | null
  stock: number
  status: string
  universal: boolean
  publishedAt: Date | null
  createdAt: Date
}
