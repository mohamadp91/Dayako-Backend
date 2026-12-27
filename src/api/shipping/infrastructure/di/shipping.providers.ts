import type { Provider } from '@nestjs/common'

import { provideClass } from '@common/di'

import {
  CREATE_COURIER,
  CREATE_SHIPMENT,
  CreateCourierUseCase,
  CreateShipmentUseCase,
  DELETE_COURIER,
  DeleteCourierUseCase,
  FIND_SHIPMENT,
  FindShipmentUseCase,
  LIST_COURIERS,
  ListCouriersUseCase,
  QUOTE_SHIPPING,
  QuoteShippingUseCase,
  REMOVE_SHIPMENT,
  RemoveShipmentUseCase,
  UPDATE_COURIER,
  UpdateCourierUseCase,
} from '../../application'
import { COURIER_REPOSITORY, SHIPMENT_REPOSITORY, SHIPPING_RATES } from './shipping.tokens'

export const ShippingUseCaseProviders: Provider[] = [
  provideClass(LIST_COURIERS, ListCouriersUseCase, [COURIER_REPOSITORY]),
  provideClass(CREATE_COURIER, CreateCourierUseCase, [COURIER_REPOSITORY]),
  provideClass(UPDATE_COURIER, UpdateCourierUseCase, [COURIER_REPOSITORY]),
  provideClass(DELETE_COURIER, DeleteCourierUseCase, [COURIER_REPOSITORY]),
  provideClass(QUOTE_SHIPPING, QuoteShippingUseCase, [SHIPPING_RATES]),
  provideClass(CREATE_SHIPMENT, CreateShipmentUseCase, [COURIER_REPOSITORY, SHIPMENT_REPOSITORY]),
  provideClass(REMOVE_SHIPMENT, RemoveShipmentUseCase, [SHIPMENT_REPOSITORY]),
  provideClass(FIND_SHIPMENT, FindShipmentUseCase, [SHIPMENT_REPOSITORY]),
]
