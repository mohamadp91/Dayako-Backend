import {
  type IVehicleModelRepository,
  type VehicleModel,
  type VehicleModelInput,
  VehicleModelNotFoundError,
} from '../../../domain'
import type { IUpdateVehicleModel } from '../../interfaces'

export default class UpdateVehicleModelUseCase implements IUpdateVehicleModel {
  constructor(private readonly models: IVehicleModelRepository) {}
  async execute(id: string, command: Partial<VehicleModelInput>): Promise<VehicleModel> {
    const model = await this.models.findById(id)
    if (!model) throw new VehicleModelNotFoundError()
    model.update(command, new Date())
    await this.models.save(model)
    return model
  }
}
