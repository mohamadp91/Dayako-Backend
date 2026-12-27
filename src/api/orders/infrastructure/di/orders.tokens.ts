import { createToken } from '@common/di'

import type {
  IAddressBook,
  ICouponService,
  IOrdersSettings,
  IProductCatalog,
  IShippingService,
} from '../../application'
import type { ICartRepository, IOrderRepository } from '../../domain'

export const CART_REPOSITORY = createToken<ICartRepository>('ORDERS_CART_REPOSITORY')
export const ORDER_REPOSITORY = createToken<IOrderRepository>('ORDERS_ORDER_REPOSITORY')
export const PRODUCT_CATALOG = createToken<IProductCatalog>('ORDERS_PRODUCT_CATALOG')
export const ADDRESS_BOOK = createToken<IAddressBook>('ORDERS_ADDRESS_BOOK')
export const SHIPPING_SERVICE = createToken<IShippingService>('ORDERS_SHIPPING_SERVICE')
export const ORDERS_SETTINGS = createToken<IOrdersSettings>('ORDERS_SETTINGS')
export const COUPON_SERVICE = createToken<ICouponService>('ORDERS_COUPON_SERVICE')
