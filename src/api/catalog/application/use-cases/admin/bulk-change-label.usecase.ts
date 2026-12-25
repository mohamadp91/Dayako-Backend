import type { IProductRepository, ManualLabel } from '../../../domain'
import type { IBulkChangeLabel } from '../../interfaces'

export default class BulkChangeLabelUseCase implements IBulkChangeLabel {
  constructor(private readonly products: IProductRepository) {}
  async execute(command: {
    productIds: string[]
    label: ManualLabel
    action: 'add' | 'remove'
  }): Promise<{ updated: number }> {
    const updated = await this.products.bulkChangeLabel(
      [...new Set(command.productIds)],
      command.label,
      command.action,
    )
    return { updated }
  }
}
