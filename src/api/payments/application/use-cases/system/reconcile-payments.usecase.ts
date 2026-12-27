import type { ITransactionRepository } from '../../../domain'
import type { IReconcilePayments } from '../../interfaces'
import type { IPaymentProcessor } from '../../payment-processor'

const MINUTE = 60_000,
  WAIT_MINUTES = 2,
  GIVE_UP_MINUTES = 120,
  BATCH = 50
export default class ReconcilePaymentsUseCase implements IReconcilePayments {
  constructor(
    private readonly transactions: ITransactionRepository,
    private readonly processor: IPaymentProcessor,
  ) {}
  async execute(now = new Date()) {
    const pending = await this.transactions.findPending(
      new Date(now.getTime() - WAIT_MINUTES * MINUTE),
      BATCH,
    )
    let paid = 0,
      expired = 0
    for (const transaction of pending) {
      if (transaction.createdAt.getTime() < now.getTime() - GIVE_UP_MINUTES * MINUTE) {
        transaction.markFailed(now, 'expired')
        await this.transactions.save(transaction)
        expired++
        continue
      }
      const result = await this.processor.process(transaction, { userReturned: false })
      if (result.kind === 'paid' || result.kind === 'refund_required') paid++
    }
    return { checked: pending.length, paid, expired }
  }
}
