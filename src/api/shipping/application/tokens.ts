import { createToken } from '@common/di'

import type * as I from './interfaces'

export const LIST_COURIERS = createToken<I.IListCouriers>('LIST_COURIERS')
export const CREATE_COURIER = createToken<I.ICreateCourier>('CREATE_COURIER')
export const UPDATE_COURIER = createToken<I.IUpdateCourier>('UPDATE_COURIER')
export const DELETE_COURIER = createToken<I.IDeleteCourier>('DELETE_COURIER')
export const QUOTE_SHIPPING = createToken<I.IQuoteShipping>('QUOTE_SHIPPING')
export const CREATE_SHIPMENT = createToken<I.ICreateShipment>('CREATE_SHIPMENT')
export const REMOVE_SHIPMENT = createToken<I.IRemoveShipment>('REMOVE_SHIPMENT')
export const FIND_SHIPMENT = createToken<I.IFindShipment>('FIND_SHIPMENT')
