import {
  GarageVehicleNotFoundError,
  type GarageVehicleView,
  type IGarageRepository,
  type IVehicleModelRepository,
  MAX_VEHICLE_YEAR,
  VehicleYearUnsupportedError,
} from '../../../domain'
import type { IUpdateMyVehicle } from '../../interfaces'

export default class UpdateMyVehicleUseCase implements IUpdateMyVehicle {
  constructor(
    private readonly garage: IGarageRepository,
    private readonly models: IVehicleModelRepository,
  ) {}
  async execute(
    userId: string,
    id: string,
    command: { year?: number; title?: string | null },
  ): Promise<GarageVehicleView> {
    const current = await this.garage.find(userId, id)
    if (!current) throw new GarageVehicleNotFoundError()
    if (command.year !== undefined) {
      const model = (await this.models.findById(current.vehicleModelId))?.toProps()
      if (
        model &&
        (command.year < model.yearFrom || command.year > (model.yearTo ?? MAX_VEHICLE_YEAR))
      ) {
        throw new VehicleYearUnsupportedError()
      }
    }
    if (!(await this.garage.update(userId, id, command))) throw new GarageVehicleNotFoundError()
    const view = await this.garage.find(userId, id)
    if (!view) throw new GarageVehicleNotFoundError()
    return view
  }
}
