import type {
  ITransactionRepository,
  Paged,
  TransactionFilter,
  TransactionProps,
} from '../../../domain'
import type { IListTransactions } from '../../interfaces'
export default class ListTransactionsUseCase implements IListTransactions {
  constructor(private readonly transactions: ITransactionRepository) {}
  execute(
    filter: TransactionFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<TransactionProps>> {
    return this.transactions.list(filter, paging)
  }
}
