import { Module } from '@nestjs/common'

import { DatabaseModule } from '@common/db'

import { CREATE_SHIPMENT, FIND_SHIPMENT, QUOTE_SHIPPING, REMOVE_SHIPMENT } from './application'
import {
  COURIER_REPOSITORY,
  ConfigShippingRates,
  CourierRepository,
  SHIPMENT_REPOSITORY,
  SHIPPING_RATES,
  ShipmentRepository,
  ShippingUseCaseProviders,
} from './infrastructure'
import { AdminCouriersController } from './presentation'

@Module({
  imports: [DatabaseModule],
  controllers: [AdminCouriersController],
  providers: [
    { provide: COURIER_REPOSITORY, useClass: CourierRepository },
    { provide: SHIPMENT_REPOSITORY, useClass: ShipmentRepository },
    { provide: SHIPPING_RATES, useClass: ConfigShippingRates },
    ...ShippingUseCaseProviders,
  ],
  exports: [QUOTE_SHIPPING, CREATE_SHIPMENT, REMOVE_SHIPMENT, FIND_SHIPMENT],
})
export class ShippingModule {}
