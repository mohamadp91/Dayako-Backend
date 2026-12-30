import { createToken } from '@common/di'

import type * as I from './interfaces'
export const GET_OVERVIEW = createToken<I.IGetOverview>('GET_OVERVIEW')
export const EXPORT_ORDERS = createToken<I.IExportOrders>('EXPORT_ORDERS')
export const EXPORT_PRODUCTS = createToken<I.IExportProducts>('EXPORT_PRODUCTS')
