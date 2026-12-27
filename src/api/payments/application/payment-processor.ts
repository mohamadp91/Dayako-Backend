import type { ITransactionRepository, PaymentResult, PaymentTransaction } from '../domain'
import type { IOrderService, IPaymentGateway } from './ports'
export interface IPaymentProcessor {
  process(
    transaction: PaymentTransaction,
    options: { cancelled?: boolean; userReturned: boolean },
  ): Promise<PaymentResult>
}
export class PaymentProcessor implements IPaymentProcessor {
  constructor(
    private readonly transactions: ITransactionRepository,
    private readonly gateway: IPaymentGateway,
    private readonly orders: IOrderService,
  ) {}
  async process(
    transaction: PaymentTransaction,
    options: { cancelled?: boolean; userReturned: boolean },
  ): Promise<PaymentResult> {
    if (transaction.status === 'paid') return this.afterConfirmed(transaction)
    if (options.cancelled) {
      transaction.markFailed(new Date(), 'cancelled_by_customer')
      await this.transactions.save(transaction)
      await this.orders.markPaymentFailed(transaction.orderId)
      return { kind: 'failed' }
    }
    let verification: Awaited<ReturnType<IPaymentGateway['verify']>>
    try {
      verification = await this.gateway.verify({
        authority: transaction.authority,
        amount: transaction.amount,
      })
    } catch {
      return { kind: 'pending' }
    }
    if (verification.kind === 'not_paid') {
      if (!options.userReturned) return { kind: 'pending' }
      transaction.markFailed(new Date(), 'not_paid')
      await this.transactions.save(transaction)
      await this.orders.markPaymentFailed(transaction.orderId)
      return { kind: 'failed' }
    }
    transaction.markPaid(new Date(), { refId: verification.refId, cardPan: verification.cardPan })
    await this.transactions.save(transaction)
    return this.afterConfirmed(transaction)
  }
  private async afterConfirmed(transaction: PaymentTransaction): Promise<PaymentResult> {
    const outcome = await this.orders.markPaid(transaction.orderId)
    const refund =
      outcome === 'rejected' ||
      (outcome === 'already_paid' &&
        (await this.transactions.hasOtherPaid(transaction.orderId, transaction.id)))
    if (refund && !transaction.refundRequired) {
      transaction.flagRefund(new Date())
      await this.transactions.save(transaction)
    }
    return { kind: refund ? 'refund_required' : 'paid' }
  }
}
