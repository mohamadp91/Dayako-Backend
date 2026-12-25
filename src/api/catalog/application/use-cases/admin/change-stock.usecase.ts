import {
  InsufficientStockError,
  type IStockRepository,
  ProductNotFoundError,
} from '../../../domain'
import type { IChangeStock, StockCommand } from '../../interfaces'

export default class ChangeStockUseCase implements IChangeStock {
  constructor(private readonly stock: IStockRepository) {}
  async execute(productId: string, command: StockCommand): Promise<{ stock: number }> {
    if (command.mode === 'set') {
      const stock = await this.stock.set(productId, command.quantity)
      if (stock === null) throw new ProductNotFoundError()
      return { stock }
    }
    const result = await this.stock.adjust(productId, command.quantity)
    if (result.kind === 'not_found') throw new ProductNotFoundError()
    if (result.kind === 'insufficient') throw new InsufficientStockError(productId)
    return { stock: result.stock }
  }
}
