import { randomUUID } from 'node:crypto'

import type { IFileStorage } from '@common/storage'

import {
  ImageLimitError,
  InvalidImageError,
  type IProductRepository,
  MAX_PRODUCT_IMAGES,
  ProductNotFoundError,
} from '../../../domain'
import { isProductImageKey, matchesImageSignature } from '../../image-files'
import type { IAttachProductImage } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'

export default class AttachProductImageUseCase implements IAttachProductImage {
  constructor(
    private readonly products: IProductRepository,
    private readonly storage: IFileStorage,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(productId: string, key: string): Promise<{ id: string; key: string }> {
    if (!(await this.products.findById(productId))) throw new ProductNotFoundError()
    if (!isProductImageKey(productId, key)) throw new InvalidImageError()
    const existing = await this.products.listImages(productId)
    const already = existing.find((image) => image.key === key)
    if (already) return { id: already.id, key }
    if (existing.length >= MAX_PRODUCT_IMAGES) throw new ImageLimitError()
    const object = await this.storage.inspect(key)
    if (!object) throw new InvalidImageError()
    if (
      object.sizeBytes > this.settings.maxImageBytes() ||
      !matchesImageSignature(key, object.head)
    ) {
      await this.storage.delete(key)
      throw new InvalidImageError()
    }
    const position = existing.reduce((highest, image) => Math.max(highest, image.position), -1) + 1
    const image = { id: randomUUID(), productId, key, position, createdAt: new Date() }
    await this.products.addImage(image)
    return { id: image.id, key }
  }
}
