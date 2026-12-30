import { Module } from '@nestjs/common'

import { SettingsModule } from '@api/settings/settings.module'
import { DatabaseModule } from '@common/db'

import { CREATE_SHIPMENT, FIND_SHIPMENT, QUOTE_SHIPPING, REMOVE_SHIPMENT } from './application'
import {
  COURIER_REPOSITORY,
  CourierRepository,
  SettingsShippingRates,
  SHIPMENT_REPOSITORY,
  SHIPPING_RATES,
  ShipmentRepository,
  ShippingUseCaseProviders,
} from './infrastructure'
import { AdminCouriersController } from './presentation'

@Module({
  imports: [DatabaseModule, SettingsModule],
  controllers: [AdminCouriersController],
  providers: [
    { provide: COURIER_REPOSITORY, useClass: CourierRepository },
    { provide: SHIPMENT_REPOSITORY, useClass: ShipmentRepository },
    { provide: SHIPPING_RATES, useClass: SettingsShippingRates },
    ...ShippingUseCaseProviders,
  ],
  exports: [QUOTE_SHIPPING, CREATE_SHIPMENT, REMOVE_SHIPMENT, FIND_SHIPMENT],
})
export class ShippingModule {}
