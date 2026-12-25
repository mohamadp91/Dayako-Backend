import { Brand, type BrandInput, type IBrandRepository } from '../../../domain'
import type { ICreateBrand } from '../../interfaces'

export default class CreateBrandUseCase implements ICreateBrand {
  constructor(private readonly brands: IBrandRepository) {}
  async execute(command: BrandInput): Promise<Brand> {
    const brand = Brand.create(command)
    await this.brands.save(brand)
    return brand
  }
}
