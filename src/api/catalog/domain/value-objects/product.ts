export const PRODUCT_STATUSES = ['draft', 'published', 'hidden'] as const
export type ProductStatus = (typeof PRODUCT_STATUSES)[number]

export const MANUAL_LABELS = ['popular', 'best_seller'] as const
export type ManualLabel = (typeof MANUAL_LABELS)[number]

export const PRODUCT_LABELS = ['newest', 'popular', 'best_seller'] as const
export type ProductLabel = (typeof PRODUCT_LABELS)[number]

export const PRODUCT_SORTS = ['newest', 'price_asc', 'price_desc', 'popular'] as const
export type ProductSort = (typeof PRODUCT_SORTS)[number]
export const SEARCH_SORTS = ['relevance', ...PRODUCT_SORTS] as const
export type SearchSort = (typeof SEARCH_SORTS)[number]

export const RESERVATION_STATUSES = ['reserved', 'released'] as const
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number]

export const NEWEST_DAYS = 30
export const MAX_PRODUCT_IMAGES = 10
export const MAX_PRICE = 2_000_000_000
export const MAX_STOCK = 1_000_000
export const RELATED_LIMIT = 8

export interface ProductProps {
  id: string
  slug: string
  sku: string
  partNumber: string | null
  name: string
  description: string | null
  categoryId: string
  brandId: string | null
  price: number
  compareAtPrice: number | null
  stock: number
  isUniversal: boolean
  status: ProductStatus
  publishedAt: Date | null
  favoriteCount: number
  /** Set by the sales job in the orders feature, never by hand. */
  autoBestSeller: boolean
  createdAt: Date
  updatedAt: Date
}

export interface ProductPrice {
  id: string
  price: number
  compareAtPrice: number | null
}

export interface PriceUpdate {
  productId: string
  expectedPrice: number
  price: number
  compareAtPrice: number | null
}

export interface ProductSpec {
  name: string
  value: string
}
export interface ProductFitment {
  vehicleModelId: string
  yearFrom: number
  yearTo: number
}
export interface ProductImage {
  id: string
  productId: string
  key: string
  position: number
  createdAt: Date
}
export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface ProductSummary {
  id: string
  slug: string
  sku: string
  name: string
  price: number
  compareAtPrice: number | null
  stock: number
  isUniversal: boolean
  status: ProductStatus
  publishedAt: Date | null
  favoriteCount: number
  autoBestSeller: boolean
  categoryId: string
  brandId: string | null
  createdAt: Date
  imageKey: string | null
  manualLabels: ManualLabel[]
  rank?: number
}

export interface ProductSnapshot {
  id: string
  slug: string
  name: string
  sku: string
  price: number
  stock: number
  imageKey: string | null
}
export interface LowStockProduct {
  id: string
  slug: string
  name: string
  stock: number
}
export interface CatalogStats {
  published: number
  draft: number
  hidden: number
  outOfStock: number
  lowStock: LowStockProduct[]
}
export interface ExportProductRow {
  sku: string
  partNumber: string | null
  name: string
  categoryName: string
  brandName: string | null
  price: number
  compareAtPrice: number | null
  stock: number
  status: ProductStatus
  isUniversal: boolean
  publishedAt: Date | null
  createdAt: Date
}

export interface ProductCard extends ProductSummary {
  labels: ProductLabel[]
}
export interface FitmentView extends ProductFitment {
  modelName: string
  brandName: string
}
export interface ProductView {
  product: ProductProps
  images: { id: string; key: string; position: number }[]
  specs: ProductSpec[]
  fitments: FitmentView[]
  manualLabels: ManualLabel[]
  category: { id: string; slug: string; name: string }
  brand: { id: string; slug: string; name: string } | null
}
export interface ProductDetail extends ProductView {
  labels: ProductLabel[]
}

export interface ProductFilter {
  search?: SearchCriteria
  categoryIds?: string[]
  brandId?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  discounted?: boolean
  label?: ProductLabel
  vehicle?: { modelId: string; year: number }
  newestSince: Date
  popularMinFavorites: number
}

export interface AdminProductFilter {
  q?: string
  status?: ProductStatus
  categoryId?: string
  brandId?: string
  inStock?: boolean
}

export interface CursorKey {
  value: string | number
  id: string
  fuzzy?: boolean
}
export type PriceChange = { mode: 'percent' | 'amount'; value: number }
export interface StockItem {
  productId: string
  quantity: number
}
export type StockChange =
  { kind: 'ok'; stock: number } | { kind: 'not_found' } | { kind: 'insufficient' }
export type ReserveResult =
  { kind: 'ok' } | { kind: 'insufficient'; productId: string } | { kind: 'released' }

export interface SearchTokenMatch {
  token: string
  brandIds: string[]
  categoryIds: string[]
  modelIds: string[]
}

export interface SearchCriteria {
  phrase: string
  fuzzy: boolean
  tokens: SearchTokenMatch[]
}

export function computeLabels(
  product: Pick<ProductSummary, 'publishedAt' | 'favoriteCount' | 'manualLabels'> & {
    autoBestSeller?: boolean
  },
  now: Date,
  popularMinFavorites: number,
): ProductLabel[] {
  const labels: ProductLabel[] = []
  const since = now.getTime() - NEWEST_DAYS * 24 * 60 * 60 * 1000
  if (product.publishedAt && product.publishedAt.getTime() >= since) labels.push('newest')
  if (
    product.manualLabels.includes('popular') ||
    (popularMinFavorites > 0 && product.favoriteCount >= popularMinFavorites)
  )
    labels.push('popular')
  if (product.manualLabels.includes('best_seller') || product.autoBestSeller) {
    labels.push('best_seller')
  }
  return labels
}
