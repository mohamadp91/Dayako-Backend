import {
  BrandNotFoundError,
  type IBrandRepository,
  type IVehicleModelRepository,
  VehicleModel,
  type VehicleModelInput,
} from '../../../domain'
import type { ICreateVehicleModel } from '../../interfaces'

export default class CreateVehicleModelUseCase implements ICreateVehicleModel {
  constructor(
    private readonly models: IVehicleModelRepository,
    private readonly brands: IBrandRepository,
  ) {}
  async execute(command: VehicleModelInput & { brandId: string }): Promise<VehicleModel> {
    const { brandId, ...input } = command
    if (!(await this.brands.findById(brandId))) throw new BrandNotFoundError()
    const model = VehicleModel.create(brandId, input)
    await this.models.save(model)
    return model
  }
}
