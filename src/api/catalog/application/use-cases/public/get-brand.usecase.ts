import { type Brand, BrandNotFoundError, type IBrandRepository } from '../../../domain'
import type { IGetBrand } from '../../interfaces'

export default class GetBrandUseCase implements IGetBrand {
  constructor(private readonly brands: IBrandRepository) {}

  async execute(slug: string): Promise<Brand> {
    const brand = await this.brands.findBySlug(slug)
    if (!brand?.isActive) throw new BrandNotFoundError()
    return brand
  }
}
