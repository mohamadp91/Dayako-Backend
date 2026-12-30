import type { ITransactionRepository } from '../../../domain'
import type { IGetPaymentStats } from '../../interfaces'

export default class GetPaymentStatsUseCase implements IGetPaymentStats {
  constructor(private readonly transactions: ITransactionRepository) {}

  async execute(): Promise<{ refundsWaiting: number }> {
    return { refundsWaiting: await this.transactions.countRefundsWaiting() }
  }
}
