import type { Brand, IBrandRepository, ListFilter } from '../../../domain'
import type { IListBrands } from '../../interfaces'

export default class ListBrandsUseCase implements IListBrands {
  constructor(private readonly brands: IBrandRepository) {}

  execute(filter: ListFilter): Promise<Brand[]> {
    return this.brands.list(filter)
  }
}
