import type { IFileStorage } from '@common/storage'

import { BrandNotFoundError, type IBrandRepository } from '../../../domain'
import type { IDeleteBrand } from '../../interfaces'

export default class DeleteBrandUseCase implements IDeleteBrand {
  constructor(
    private readonly brands: IBrandRepository,
    private readonly storage: IFileStorage,
  ) {}
  async execute(id: string): Promise<void> {
    const brand = await this.brands.findById(id)
    if (!brand || !(await this.brands.delete(id))) throw new BrandNotFoundError()
    if (brand.imageKey) await this.storage.delete(brand.imageKey).catch(() => undefined)
  }
}
