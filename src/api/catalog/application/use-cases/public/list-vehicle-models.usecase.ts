import {
  BrandNotFoundError,
  type IBrandRepository,
  type IVehicleModelRepository,
  type ListFilter,
  type VehicleModel,
} from '../../../domain'
import type { IListVehicleModels } from '../../interfaces'

export default class ListVehicleModelsUseCase implements IListVehicleModels {
  constructor(
    private readonly models: IVehicleModelRepository,
    private readonly brands: IBrandRepository,
  ) {}

  async execute(brandId: string, filter: ListFilter): Promise<VehicleModel[]> {
    const brand = await this.brands.findById(brandId)
    if (!brand || (filter.activeOnly && !brand.isActive)) throw new BrandNotFoundError()
    return this.models.listByBrand(brandId, filter)
  }
}
