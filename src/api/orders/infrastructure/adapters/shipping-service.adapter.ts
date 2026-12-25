import { Inject, Injectable } from '@nestjs/common'

import {
  CREATE_SHIPMENT,
  FIND_SHIPMENT,
  type ICreateShipment,
  type IFindShipment,
  type IQuoteShipping,
  type IRemoveShipment,
  QUOTE_SHIPPING,
  REMOVE_SHIPMENT,
} from '@api/shipping/application'

import type { IShippingService } from '../../application'
import type { ShipmentInfo, ShippingQuote } from '../../domain'

@Injectable()
export class ShippingServiceAdapter implements IShippingService {
  constructor(
    @Inject(QUOTE_SHIPPING) private readonly quotePort: IQuoteShipping,
    @Inject(CREATE_SHIPMENT) private readonly createPort: ICreateShipment,
    @Inject(REMOVE_SHIPMENT) private readonly removePort: IRemoveShipment,
    @Inject(FIND_SHIPMENT) private readonly findPort: IFindShipment,
  ) {}
  quote(input: Parameters<IShippingService['quote']>[0]): Promise<ShippingQuote> {
    return this.quotePort.execute(input)
  }
  createShipment(command: Parameters<IShippingService['createShipment']>[0]) {
    return this.createPort.execute(command)
  }
  removeShipment(orderId: string) {
    return this.removePort.execute(orderId)
  }
  findShipment(orderId: string): Promise<ShipmentInfo | null> {
    return this.findPort.execute(orderId)
  }
}
