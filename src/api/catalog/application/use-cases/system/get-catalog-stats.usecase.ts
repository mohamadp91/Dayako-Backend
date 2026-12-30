import type { CatalogStats, IProductQueryRepository } from '../../../domain'
import type { IGetCatalogStats } from '../../interfaces'

export default class GetCatalogStatsUseCase implements IGetCatalogStats {
  constructor(private readonly products: IProductQueryRepository) {}

  execute(lowStockAt: number): Promise<CatalogStats> {
    return this.products.stats(lowStockAt)
  }
}
