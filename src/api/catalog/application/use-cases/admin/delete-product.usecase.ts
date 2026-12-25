import type { IFileStorage } from '@common/storage'

import { type IProductRepository, ProductNotFoundError } from '../../../domain'
import type { IDeleteProduct } from '../../interfaces'

export default class DeleteProductUseCase implements IDeleteProduct {
  constructor(
    private readonly products: IProductRepository,
    private readonly storage: IFileStorage,
  ) {}
  async execute(id: string): Promise<void> {
    const images = await this.products.listImages(id)
    if (!(await this.products.delete(id))) throw new ProductNotFoundError()
    for (const image of images) await this.storage.delete(image.key).catch(() => undefined)
  }
}
