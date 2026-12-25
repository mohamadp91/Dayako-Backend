import { randomUUID } from 'node:crypto'

import {
  BrandNotFoundError,
  GarageLimitError,
  type GarageVehicleView,
  type IBrandRepository,
  type IGarageRepository,
  type IVehicleModelRepository,
  MAX_GARAGE_VEHICLES,
  MAX_VEHICLE_YEAR,
  VehicleModelNotFoundError,
  VehicleYearUnsupportedError,
} from '../../../domain'
import type { IAddMyVehicle } from '../../interfaces'

export default class AddMyVehicleUseCase implements IAddMyVehicle {
  constructor(
    private readonly garage: IGarageRepository,
    private readonly models: IVehicleModelRepository,
    private readonly brands: IBrandRepository,
  ) {}
  async execute(
    userId: string,
    command: { vehicleModelId: string; year: number; title?: string | null },
  ): Promise<GarageVehicleView> {
    const model = (await this.models.findById(command.vehicleModelId))?.toProps()
    if (!model?.isActive) throw new VehicleModelNotFoundError()
    if (!(await this.brands.findById(model.brandId))?.isActive) throw new BrandNotFoundError()
    if (command.year < model.yearFrom || command.year > (model.yearTo ?? MAX_VEHICLE_YEAR)) {
      throw new VehicleYearUnsupportedError()
    }
    const id = randomUUID()
    const added = await this.garage.add(
      {
        id,
        userId,
        vehicleModelId: model.id,
        year: command.year,
        title: command.title ?? null,
        createdAt: new Date(),
      },
      MAX_GARAGE_VEHICLES,
    )
    if (!added) throw new GarageLimitError()
    const view = await this.garage.find(userId, id)
    if (!view) throw new VehicleModelNotFoundError()
    return view
  }
}
