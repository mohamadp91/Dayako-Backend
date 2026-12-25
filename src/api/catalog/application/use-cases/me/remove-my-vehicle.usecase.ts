import { GarageVehicleNotFoundError, type IGarageRepository } from '../../../domain'
import type { IRemoveMyVehicle } from '../../interfaces'

export default class RemoveMyVehicleUseCase implements IRemoveMyVehicle {
  constructor(private readonly garage: IGarageRepository) {}
  async execute(userId: string, id: string): Promise<void> {
    if (!(await this.garage.remove(userId, id))) throw new GarageVehicleNotFoundError()
  }
}
