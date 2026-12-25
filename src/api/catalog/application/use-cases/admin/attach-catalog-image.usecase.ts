import type { IFileStorage } from '@common/storage'

import {
  BrandNotFoundError,
  type CatalogImageTarget,
  CategoryNotFoundError,
  type IBrandRepository,
  type ICategoryRepository,
  InvalidImageError,
} from '../../../domain'
import { isImageKeyOf, matchesImageSignature } from '../../image-files'
import type { IAttachCatalogImage } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'

export default class AttachCatalogImageUseCase implements IAttachCatalogImage {
  constructor(
    private readonly categories: ICategoryRepository,
    private readonly brands: IBrandRepository,
    private readonly storage: IFileStorage,
    private readonly settings: ICatalogSettings,
  ) {}

  async execute(
    target: CatalogImageTarget,
    id: string,
    key: string,
  ): Promise<{ imageKey: string }> {
    if (target === 'category') {
      const category = await this.categories.findById(id)
      if (!category) throw new CategoryNotFoundError()
      await this.verify(target, id, key)
      const previous = category.imageKey
      category.setImage(key, new Date())
      await this.categories.save(category)
      await this.discard(previous, key)
    } else {
      const brand = await this.brands.findById(id)
      if (!brand) throw new BrandNotFoundError()
      await this.verify(target, id, key)
      const previous = brand.imageKey
      brand.setImage(key, new Date())
      await this.brands.save(brand)
      await this.discard(previous, key)
    }
    return { imageKey: key }
  }

  private async verify(target: CatalogImageTarget, id: string, key: string): Promise<void> {
    if (!isImageKeyOf(target, id, key)) throw new InvalidImageError()
    const object = await this.storage.inspect(key)
    if (!object) throw new InvalidImageError()
    if (
      object.sizeBytes > this.settings.maxImageBytes() ||
      !matchesImageSignature(key, object.head)
    ) {
      await this.storage.delete(key)
      throw new InvalidImageError()
    }
  }

  private async discard(previous: string | null, current: string): Promise<void> {
    if (previous && previous !== current) await this.storage.delete(previous).catch(() => undefined)
  }
}
