import { randomUUID } from 'node:crypto'

import type { IFileStorage, PresignedUpload } from '@common/storage'

import {
  BrandNotFoundError,
  type CatalogImageTarget,
  CategoryNotFoundError,
  type IBrandRepository,
  type ICategoryRepository,
  InvalidImageError,
} from '../../../domain'
import { IMAGE_TYPES, type ImageContentType, imagePrefix } from '../../image-files'
import type { IPresignCatalogImage } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'

export default class PresignCatalogImageUseCase implements IPresignCatalogImage {
  constructor(
    private readonly categories: ICategoryRepository,
    private readonly brands: IBrandRepository,
    private readonly storage: IFileStorage,
    private readonly settings: ICatalogSettings,
  ) {}

  async execute(
    target: CatalogImageTarget,
    id: string,
    command: { contentType: string; sizeBytes: number },
  ): Promise<PresignedUpload & { key: string }> {
    if (target === 'category' && !(await this.categories.findById(id)))
      throw new CategoryNotFoundError()
    if (target === 'brand' && !(await this.brands.findById(id))) throw new BrandNotFoundError()
    const extension = IMAGE_TYPES[command.contentType as ImageContentType]
    if (!extension || command.sizeBytes > this.settings.maxImageBytes())
      throw new InvalidImageError()
    const key = `${imagePrefix(target, id)}${randomUUID()}.${extension}`
    const upload = await this.storage.presignUpload({
      key,
      contentType: command.contentType,
      sizeBytes: command.sizeBytes,
      expiresInSeconds: this.settings.uploadUrlTtlSeconds(),
    })
    return { ...upload, key }
  }
}
