import { type IVehicleModelRepository, VehicleModelNotFoundError } from '../../../domain'
import type { IDeleteVehicleModel } from '../../interfaces'

export default class DeleteVehicleModelUseCase implements IDeleteVehicleModel {
  constructor(private readonly models: IVehicleModelRepository) {}
  async execute(id: string): Promise<void> {
    if (!(await this.models.delete(id))) throw new VehicleModelNotFoundError()
  }
}
