import type {
  CatalogSummary,
  DayRange,
  OrderCounts,
  OrderExportRow,
  ProductExportRow,
  Queues,
  SalesReport,
  TopProduct,
} from '../domain'
export interface IDashboardSources {
  salesReport(range: DayRange): Promise<SalesReport>
  orderStats(
    range: DayRange,
  ): Promise<{ byStatus: OrderCounts; toShip: number; topProducts: TopProduct[] }>
  catalogStats(lowStockAt: number): Promise<CatalogSummary>
  queues(): Promise<Queues>
  orderRows(range: DayRange, limit: number): Promise<OrderExportRow[]>
  productRows(limit: number): Promise<ProductExportRow[]>
}
