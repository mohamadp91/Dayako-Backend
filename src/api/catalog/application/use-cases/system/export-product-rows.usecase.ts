import type { ExportProductRow, IProductQueryRepository } from '../../../domain'
import type { IExportProductRows } from '../../interfaces'

export default class ExportProductRowsUseCase implements IExportProductRows {
  constructor(private readonly products: IProductQueryRepository) {}

  execute(limit: number): Promise<ExportProductRow[]> {
    return this.products.listForExport(limit)
  }
}
