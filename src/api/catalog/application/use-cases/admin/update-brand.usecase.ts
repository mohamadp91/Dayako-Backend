import {
  type Brand,
  type BrandInput,
  BrandNotFoundError,
  type IBrandRepository,
} from '../../../domain'
import type { IUpdateBrand } from '../../interfaces'

export default class UpdateBrandUseCase implements IUpdateBrand {
  constructor(private readonly brands: IBrandRepository) {}
  async execute(id: string, command: Partial<BrandInput>): Promise<Brand> {
    const brand = await this.brands.findById(id)
    if (!brand) throw new BrandNotFoundError()
    brand.update(command, new Date())
    await this.brands.save(brand)
    return brand
  }
}
