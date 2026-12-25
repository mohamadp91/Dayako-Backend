import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from '@nestjs/common'

import {
  EXPIRE_UNPAID_ORDERS,
  type IExpireUnpaidOrders,
  type IOrdersSettings,
} from '../../application'
import { ORDERS_SETTINGS } from '../../infrastructure/di/orders.tokens'

@Injectable()
export default class OrderExpiryJob implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(OrderExpiryJob.name)
  private timer: NodeJS.Timeout | null = null
  private running = false
  constructor(
    @Inject(EXPIRE_UNPAID_ORDERS) private readonly expire: IExpireUnpaidOrders,
    @Inject(ORDERS_SETTINGS) private readonly settings: IOrdersSettings,
  ) {}
  onApplicationBootstrap() {
    const seconds = this.settings.expiryIntervalSeconds()
    if (seconds <= 0) return
    this.timer = setInterval(() => void this.tick(), seconds * 1000)
    this.timer.unref()
  }
  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }
  private async tick() {
    if (this.running) return
    this.running = true
    try {
      const result = await this.expire.execute()
      if (result.expired) this.logger.log(`Expired ${result.expired} unpaid order(s)`)
    } catch (error) {
      this.logger.error(`Expiring unpaid orders failed: ${String(error)}`)
    } finally {
      this.running = false
    }
  }
}
