import { type ITransactionRepository, TransactionNotFoundError } from '../../../domain'
import type { CompletePaymentCommand, ICompletePayment } from '../../interfaces'
import type { IPaymentProcessor } from '../../payment-processor'
import type { IOrderService } from '../../ports'
export default class CompletePaymentUseCase implements ICompletePayment {
  constructor(
    private readonly transactions: ITransactionRepository,
    private readonly processor: IPaymentProcessor,
    private readonly orders: IOrderService,
  ) {}
  async execute(command: CompletePaymentCommand) {
    const transaction = await this.transactions.findByAuthority(command.authority)
    if (!transaction) throw new TransactionNotFoundError()
    const result = await this.processor.process(transaction, {
      cancelled: command.cancelled,
      userReturned: true,
    })
    const order = await this.orders.getForPayment(transaction.orderId, transaction.userId)
    return { kind: result.kind, orderId: transaction.orderId, orderCode: order.code }
  }
}
