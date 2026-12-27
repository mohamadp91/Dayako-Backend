import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from '@nestjs/common'

import {
  type IPaymentsSettings,
  type IReconcilePayments,
  RECONCILE_PAYMENTS,
} from '../../application'
import { PAYMENTS_SETTINGS } from '../../infrastructure/di/payments.tokens'
@Injectable()
export default class PaymentReconcileJob implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(PaymentReconcileJob.name)
  private timer: NodeJS.Timeout | null = null
  private running = false
  constructor(
    @Inject(RECONCILE_PAYMENTS) private readonly reconcile: IReconcilePayments,
    @Inject(PAYMENTS_SETTINGS) private readonly settings: IPaymentsSettings,
  ) {}
  onApplicationBootstrap() {
    const seconds = this.settings.reconcileIntervalSeconds()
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
      const { paid, expired } = await this.reconcile.execute()
      if (paid > 0 || expired > 0)
        this.logger.log(`Reconciled payments: ${paid} paid, ${expired} closed`)
    } catch (error) {
      this.logger.error(`Reconciling payments failed: ${String(error)}`)
    } finally {
      this.running = false
    }
  }
}
