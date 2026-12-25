import { createToken } from '@common/di'

import type { IShippingRates } from '../../application'
import type { ICourierRepository, IShipmentRepository } from '../../domain'

export const COURIER_REPOSITORY = createToken<ICourierRepository>('SHIPPING_COURIER_REPOSITORY')
export const SHIPMENT_REPOSITORY = createToken<IShipmentRepository>('SHIPPING_SHIPMENT_REPOSITORY')
export const SHIPPING_RATES = createToken<IShippingRates>('SHIPPING_RATES')
