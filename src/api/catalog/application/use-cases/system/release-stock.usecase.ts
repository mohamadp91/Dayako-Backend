import type { IStockRepository } from '../../../domain'
import type { IReleaseStock } from '../../interfaces'

export default class ReleaseStockUseCase implements IReleaseStock {
  constructor(private readonly stock: IStockRepository) {}
  execute(orderId: string): Promise<void> {
    return this.stock.release(orderId)
  }
}
