import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from '@nestjs/common'

import {
  type IOrdersSettings,
  type IRefreshBestSellers,
  REFRESH_BEST_SELLERS,
} from '../../application'
import { ORDERS_SETTINGS } from '../../infrastructure/di/orders.tokens'

@Injectable()
export default class BestSellerJob implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(BestSellerJob.name)
  private timer: NodeJS.Timeout | null = null
  private running = false

  constructor(
    @Inject(REFRESH_BEST_SELLERS) private readonly refresh: IRefreshBestSellers,
    @Inject(ORDERS_SETTINGS) private readonly settings: IOrdersSettings,
  ) {}

  onApplicationBootstrap(): void {
    const seconds = this.settings.bestSellerIntervalSeconds()
    if (seconds <= 0) return
    this.timer = setInterval(() => void this.tick(), seconds * 1000)
    this.timer.unref()
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }

  private async tick(): Promise<void> {
    if (this.running) return
    this.running = true
    try {
      const { products } = await this.refresh.execute()
      this.logger.log(`Best sellers refreshed: ${products} product(s)`)
    } catch (error) {
      this.logger.error(`Refreshing best sellers failed: ${String(error)}`)
    } finally {
      this.running = false
    }
  }
}
