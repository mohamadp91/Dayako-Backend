import type { GarageVehicleView, IGarageRepository } from '../../../domain'
import type { IListMyVehicles } from '../../interfaces'

export default class ListMyVehiclesUseCase implements IListMyVehicles {
  constructor(private readonly garage: IGarageRepository) {}
  execute(userId: string): Promise<GarageVehicleView[]> {
    return this.garage.list(userId)
  }
}
