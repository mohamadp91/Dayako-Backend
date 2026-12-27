import { randomUUID } from 'node:crypto'

import {
  CourierInactiveError,
  CourierNotFoundError,
  type ICourierRepository,
  type IShipmentRepository,
} from '../../../domain'
import type {
  ICreateShipment,
  IFindShipment,
  IQuoteShipping,
  IRemoveShipment,
} from '../../interfaces'
import type { IShippingRates } from '../../ports'

export class QuoteShippingUseCase implements IQuoteShipping {
  constructor(private readonly rates: IShippingRates) {}
  execute(input: Parameters<IQuoteShipping['execute']>[0]) {
    return this.rates.quote(input)
  }
}
export class CreateShipmentUseCase implements ICreateShipment {
  constructor(
    private readonly couriers: ICourierRepository,
    private readonly shipments: IShipmentRepository,
  ) {}
  async execute(command: Parameters<ICreateShipment['execute']>[0]) {
    const courier = await this.couriers.findById(command.courierId)
    if (!courier) throw new CourierNotFoundError()
    if (!courier.isActive) throw new CourierInactiveError()
    await this.shipments.add({ id: randomUUID(), ...command, createdAt: new Date() })
  }
}
export class RemoveShipmentUseCase implements IRemoveShipment {
  constructor(private readonly shipments: IShipmentRepository) {}
  async execute(orderId: string) {
    await this.shipments.removeByOrderId(orderId)
  }
}
export class FindShipmentUseCase implements IFindShipment {
  constructor(private readonly shipments: IShipmentRepository) {}
  execute(orderId: string) {
    return this.shipments.findInfoByOrderId(orderId)
  }
}
