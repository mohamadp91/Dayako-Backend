import { dayKey, EXPORT_ROW_LIMIT, ExportTooLargeError, toCsv } from '../../domain'
import type { CsvFile, IExportProducts } from '../interfaces'
import type { IDashboardSources } from '../ports'
export const PRODUCT_HEADERS = [
  'sku',
  'part_number',
  'name',
  'category',
  'brand',
  'price',
  'compare_at_price',
  'stock',
  'status',
  'universal',
  'published_at',
  'created_at',
]
export default class ExportProductsUseCase implements IExportProducts {
  constructor(private readonly sources: IDashboardSources) {}
  async execute(): Promise<CsvFile> {
    const rows = await this.sources.productRows(EXPORT_ROW_LIMIT + 1)
    if (rows.length > EXPORT_ROW_LIMIT) throw new ExportTooLargeError()
    return {
      filename: `products-${dayKey(new Date())}.csv`,
      csv: toCsv(
        PRODUCT_HEADERS,
        rows.map((row) => [
          row.sku,
          row.partNumber,
          row.name,
          row.category,
          row.brand,
          row.price,
          row.compareAtPrice,
          row.stock,
          row.status,
          row.universal,
          row.publishedAt,
          row.createdAt,
        ]),
      ),
    }
  }
}
