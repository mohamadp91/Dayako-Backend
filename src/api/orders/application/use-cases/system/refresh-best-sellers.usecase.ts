import type { IOrderRepository } from '../../../domain'
import type { IRefreshBestSellers } from '../../interfaces'
import type { IOrdersSettings, IProductCatalog } from '../../ports'

const DAY = 24 * 60 * 60 * 1000

export default class RefreshBestSellersUseCase implements IRefreshBestSellers {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly catalog: IProductCatalog,
    private readonly settings: IOrdersSettings,
  ) {}

  async execute(now: Date = new Date()): Promise<{ products: number }> {
    const top = await this.orders.topSellers({
      since: new Date(now.getTime() - this.settings.bestSellerDays() * DAY),
      limit: this.settings.bestSellerTop(),
      minUnits: this.settings.bestSellerMinUnits(),
    })
    await this.catalog.setAutoBestSellers(top.map((item) => item.productId))
    return { products: top.length }
  }
}
