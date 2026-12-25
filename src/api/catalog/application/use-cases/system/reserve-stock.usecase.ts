import {
  InsufficientStockError,
  type IStockRepository,
  ReservationReleasedError,
  type StockItem,
} from '../../../domain'
import type { IReserveStock } from '../../interfaces'

export default class ReserveStockUseCase implements IReserveStock {
  constructor(private readonly stock: IStockRepository) {}
  async execute(orderId: string, items: StockItem[]): Promise<void> {
    const merged = new Map<string, number>()
    for (const item of items)
      merged.set(item.productId, (merged.get(item.productId) ?? 0) + item.quantity)
    const result = await this.stock.reserve(
      orderId,
      [...merged].map(([productId, quantity]) => ({ productId, quantity })),
    )
    if (result.kind === 'insufficient') throw new InsufficientStockError(result.productId)
    if (result.kind === 'released') throw new ReservationReleasedError()
  }
}
