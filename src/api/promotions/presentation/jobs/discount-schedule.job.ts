import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from '@nestjs/common'

import {
  type IPromotionsSettings,
  type IRunDiscountSchedule,
  RUN_DISCOUNT_SCHEDULE,
} from '../../application'
import { PROMOTIONS_SETTINGS } from '../../infrastructure/di/promotions.tokens'
@Injectable()
export default class DiscountScheduleJob implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(DiscountScheduleJob.name)
  private timer: NodeJS.Timeout | null = null
  private running = false
  constructor(
    @Inject(RUN_DISCOUNT_SCHEDULE) private readonly schedule: IRunDiscountSchedule,
    @Inject(PROMOTIONS_SETTINGS) private readonly settings: IPromotionsSettings,
  ) {}
  onApplicationBootstrap() {
    const seconds = this.settings.intervalSeconds()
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
      const { started, ended } = await this.schedule.execute()
      if (started || ended) this.logger.log(`Discounts: ${started} started, ${ended} ended`)
    } catch (error) {
      this.logger.error(`Running the discount schedule failed: ${String(error)}`)
    } finally {
      this.running = false
    }
  }
}
