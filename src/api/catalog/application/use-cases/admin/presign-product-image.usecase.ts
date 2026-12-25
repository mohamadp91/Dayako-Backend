import { randomUUID } from 'node:crypto'

import type { IFileStorage, PresignedUpload } from '@common/storage'

import {
  ImageLimitError,
  InvalidImageError,
  type IProductRepository,
  MAX_PRODUCT_IMAGES,
  ProductNotFoundError,
} from '../../../domain'
import { IMAGE_TYPES, type ImageContentType, productImagePrefix } from '../../image-files'
import type { IPresignProductImage } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'

export default class PresignProductImageUseCase implements IPresignProductImage {
  constructor(
    private readonly products: IProductRepository,
    private readonly storage: IFileStorage,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(
    productId: string,
    command: { contentType: string; sizeBytes: number },
  ): Promise<PresignedUpload & { key: string }> {
    if (!(await this.products.findById(productId))) throw new ProductNotFoundError()
    if ((await this.products.listImages(productId)).length >= MAX_PRODUCT_IMAGES)
      throw new ImageLimitError()
    const extension = IMAGE_TYPES[command.contentType as ImageContentType]
    if (!extension || command.sizeBytes > this.settings.maxImageBytes())
      throw new InvalidImageError()
    const key = `${productImagePrefix(productId)}${randomUUID()}.${extension}`
    const upload = await this.storage.presignUpload({
      key,
      contentType: command.contentType,
      sizeBytes: command.sizeBytes,
      expiresInSeconds: this.settings.uploadUrlTtlSeconds(),
    })
    return { ...upload, key }
  }
}
