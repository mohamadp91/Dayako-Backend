import type { PresignedUpload } from '@common/storage'

import type {
  AdminProductFilter,
  CatalogStats,
  ExportProductRow,
  ManualLabel,
  Paged,
  PriceChange,
  PriceUpdate,
  ProductCard,
  ProductDetail,
  ProductFitment,
  ProductLabel,
  ProductPrice,
  ProductSnapshot,
  ProductSpec,
  SearchSort,
  StockItem,
} from '../../domain'

export interface PublicProductQuery {
  q?: string
  categorySlug?: string
  brandSlug?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  discounted?: boolean
  label?: ProductLabel
  vehicleModelId?: string
  year?: number
  sort: SearchSort
  cursor?: string
  pageSize: number
}
export interface ProductCommand {
  slug: string
  sku: string
  partNumber?: string | null
  name: string
  description?: string | null
  categoryId: string
  brandId?: string | null
  price: number
  compareAtPrice?: number | null
  isUniversal?: boolean
  specs?: ProductSpec[]
  fitments?: ProductFitment[]
  labels?: ManualLabel[]
}
export type CreateProductCommand = ProductCommand & { stock?: number }
export type StockCommand = { mode: 'set' | 'adjust'; quantity: number }
export interface IListProducts {
  execute(query: PublicProductQuery): Promise<{ items: ProductCard[]; nextCursor: string | null }>
}

export interface ILookupProducts {
  execute(ids: string[]): Promise<ProductSnapshot[]>
}
export interface IGetProductPrices {
  execute(ids: string[]): Promise<ProductPrice[]>
}
export interface ISetProductPrices {
  execute(changes: PriceUpdate[]): Promise<string[]>
}
export interface ProductRef {
  id: string
  slug: string
  name: string
}
/** For the orders feature. */
export interface ISetAutoBestSellers {
  execute(productIds: string[]): Promise<void>
}
export interface IGetCatalogStats {
  execute(lowStockAt: number): Promise<CatalogStats>
}
export interface IExportProductRows {
  execute(limit: number): Promise<ExportProductRow[]>
}
/** For the reviews feature. */
export interface IFindPublicProduct {
  execute(slug: string): Promise<ProductRef | null>
}
export interface IGetProduct {
  execute(slug: string): Promise<ProductDetail>
}
export interface IListRelatedProducts {
  execute(slug: string): Promise<ProductCard[]>
}
export interface IListAdminProducts {
  execute(
    filter: AdminProductFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<ProductCard>>
}
export interface IGetAdminProduct {
  execute(id: string): Promise<ProductDetail>
}
export interface ICreateProduct {
  execute(command: CreateProductCommand): Promise<ProductDetail>
}
export interface IUpdateProduct {
  execute(id: string, command: Partial<ProductCommand>): Promise<ProductDetail>
}
export interface IDeleteProduct {
  execute(id: string): Promise<void>
}
export interface IPublishProduct {
  execute(id: string): Promise<ProductDetail>
}
export interface IHideProduct {
  execute(id: string): Promise<ProductDetail>
}
export interface IBulkChangePrices {
  execute(command: { productIds: string[]; change: PriceChange }): Promise<{ updated: number }>
}
export interface IBulkChangeLabel {
  execute(command: {
    productIds: string[]
    label: ManualLabel
    action: 'add' | 'remove'
  }): Promise<{ updated: number }>
}
export interface IPresignProductImage {
  execute(
    productId: string,
    command: { contentType: string; sizeBytes: number },
  ): Promise<PresignedUpload & { key: string }>
}
export interface IAttachProductImage {
  execute(productId: string, key: string): Promise<{ id: string; key: string }>
}
export interface IDeleteProductImage {
  execute(productId: string, imageId: string): Promise<void>
}
export interface IChangeStock {
  execute(productId: string, command: StockCommand): Promise<{ stock: number }>
}
export interface IReserveStock {
  execute(orderId: string, items: StockItem[]): Promise<void>
}
export interface IReleaseStock {
  execute(orderId: string): Promise<void>
}
