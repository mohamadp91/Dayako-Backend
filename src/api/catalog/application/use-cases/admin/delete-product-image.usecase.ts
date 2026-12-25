import type { IFileStorage } from '@common/storage'

import { type IProductRepository, ProductImageNotFoundError } from '../../../domain'
import type { IDeleteProductImage } from '../../interfaces'

export default class DeleteProductImageUseCase implements IDeleteProductImage {
  constructor(
    private readonly products: IProductRepository,
    private readonly storage: IFileStorage,
  ) {}
  async execute(productId: string, imageId: string): Promise<void> {
    const removed = await this.products.removeImage(productId, imageId)
    if (!removed) throw new ProductImageNotFoundError()
    await this.storage.delete(removed.key).catch(() => undefined)
  }
}
