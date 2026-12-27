import { Courier, CourierNotFoundError, type ICourierRepository } from '../../../domain'
import type {
  ICreateCourier,
  IDeleteCourier,
  IListCouriers,
  IUpdateCourier,
} from '../../interfaces'

export class ListCouriersUseCase implements IListCouriers {
  constructor(private readonly couriers: ICourierRepository) {}
  execute(filter: { activeOnly: boolean }) {
    return this.couriers.list(filter)
  }
}
export class CreateCourierUseCase implements ICreateCourier {
  constructor(private readonly couriers: ICourierRepository) {}
  async execute(command: Parameters<ICreateCourier['execute']>[0]) {
    const courier = Courier.create(command)
    await this.couriers.save(courier)
    return courier
  }
}
export class UpdateCourierUseCase implements IUpdateCourier {
  constructor(private readonly couriers: ICourierRepository) {}
  async execute(id: string, command: Parameters<IUpdateCourier['execute']>[1]) {
    const courier = await this.couriers.findById(id)
    if (!courier) throw new CourierNotFoundError()
    courier.update(command, new Date())
    await this.couriers.save(courier)
    return courier
  }
}
export class DeleteCourierUseCase implements IDeleteCourier {
  constructor(private readonly couriers: ICourierRepository) {}
  async execute(id: string) {
    if (!(await this.couriers.delete(id))) throw new CourierNotFoundError()
  }
}
