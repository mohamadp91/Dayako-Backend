import type { Product } from '../entities'
import type {
  AdminProductFilter,
  CatalogStats,
  CursorKey,
  ExportProductRow,
  ManualLabel,
  Paged,
  PriceChange,
  PriceUpdate,
  ProductFilter,
  ProductImage,
  ProductPrice,
  ProductSnapshot,
  ProductSummary,
  ProductView,
  ReserveResult,
  SearchCriteria,
  SearchSort,
  StockChange,
  StockItem,
} from '../value-objects'

export interface IProductRepository {
  findById(id: string): Promise<Product | null>
  save(product: Product): Promise<void>
  delete(id: string): Promise<boolean>
  listImages(productId: string): Promise<ProductImage[]>
  addImage(image: ProductImage): Promise<void>
  removeImage(productId: string, imageId: string): Promise<ProductImage | null>
  bulkChangePrice(ids: string[], change: PriceChange): Promise<number | null>
  pricesOf(ids: string[]): Promise<ProductPrice[]>
  setPrices(changes: PriceUpdate[]): Promise<string[]>
  /** The sales job's result: exactly these products carry the automatic label. Returns how many were newly marked. */
  setAutoBestSellers(ids: string[]): Promise<number>
  bulkChangeLabel(ids: string[], label: ManualLabel, action: 'add' | 'remove'): Promise<number>
  reindexSearch(
    afterId: string | null,
    limit: number,
  ): Promise<{ processed: number; lastId: string | null }>
}

export interface IProductQueryRepository {
  listPublic(
    filter: ProductFilter,
    sort: SearchSort,
    page: { after: CursorKey | null; limit: number },
  ): Promise<ProductSummary[]>
  listAdmin(
    filter: AdminProductFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<ProductSummary>>
  getView(
    key: { id: string } | { slug: string },
    options: { publicOnly: boolean },
  ): Promise<ProductView | null>
  listRelated(productId: string, categoryId: string, limit: number): Promise<ProductSummary[]>
  listFavorites(
    userId: string,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<ProductSummary>>
  buildSearch(query: string): Promise<SearchCriteria | null>
  lookup(ids: string[]): Promise<ProductSnapshot[]>
  stats(lowStockAt: number): Promise<CatalogStats>
  listForExport(limit: number): Promise<ExportProductRow[]>
}

export interface IStockRepository {
  adjust(productId: string, delta: number): Promise<StockChange>
  set(productId: string, quantity: number): Promise<number | null>
  reserve(orderId: string, items: StockItem[]): Promise<ReserveResult>
  release(orderId: string): Promise<void>
}
