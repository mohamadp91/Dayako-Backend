import type { IProductRepository } from '../../../domain'
import type { IReindexSearch } from '../../interfaces'

const BATCH = 200

export default class ReindexSearchUseCase implements IReindexSearch {
  constructor(private readonly products: IProductRepository) {}
  async execute(): Promise<{ updated: number }> {
    let updated = 0
    let after: string | null = null
    for (;;) {
      const batch = await this.products.reindexSearch(after, BATCH)
      updated += batch.processed
      after = batch.lastId
      if (batch.processed < BATCH) return { updated }
    }
  }
}
