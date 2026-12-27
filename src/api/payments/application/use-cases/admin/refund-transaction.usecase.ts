import {
  type ITransactionRepository,
  NotRefundableError,
  TransactionNotFoundError,
  type TransactionProps,
} from '../../../domain'
import type { IRefundTransaction } from '../../interfaces'
export default class RefundTransactionUseCase implements IRefundTransaction {
  constructor(private readonly transactions: ITransactionRepository) {}
  async execute(id: string, note: string): Promise<TransactionProps> {
    const transaction = await this.transactions.findById(id)
    if (!transaction) throw new TransactionNotFoundError()
    if (!transaction.markRefunded(new Date(), note)) throw new NotRefundableError()
    await this.transactions.save(transaction)
    return transaction.toProps()
  }
}
