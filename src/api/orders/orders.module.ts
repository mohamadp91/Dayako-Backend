import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { ShippingModule } from '@api/shipping/shipping.module'
import { UsersModule } from '@api/users/users.module'
import { DatabaseModule } from '@common/db'
import { StorageModule } from '@common/storage'

import { GET_ORDER_FOR_PAYMENT, MARK_ORDER_PAID, MARK_ORDER_PAYMENT_FAILED } from './application'
import {
  ADDRESS_BOOK,
  CART_REPOSITORY,
  CartRepository,
  CatalogProductAdapter,
  ConfigOrdersSettings,
  ORDER_REPOSITORY,
  ORDERS_SETTINGS,
  OrderRepository,
  OrdersUseCaseProviders,
  PRODUCT_CATALOG,
  SHIPPING_SERVICE,
  ShippingServiceAdapter,
  UsersAddressAdapter,
} from './infrastructure'
import {
  AdminOrdersController,
  CartController,
  OrderExpiryJob,
  OrdersController,
} from './presentation'

@Module({
  imports: [DatabaseModule, StorageModule, CatalogModule, UsersModule, ShippingModule],
  controllers: [CartController, OrdersController, AdminOrdersController],
  providers: [
    { provide: CART_REPOSITORY, useClass: CartRepository },
    { provide: ORDER_REPOSITORY, useClass: OrderRepository },
    { provide: PRODUCT_CATALOG, useClass: CatalogProductAdapter },
    { provide: ADDRESS_BOOK, useClass: UsersAddressAdapter },
    { provide: SHIPPING_SERVICE, useClass: ShippingServiceAdapter },
    { provide: ORDERS_SETTINGS, useClass: ConfigOrdersSettings },
    ...OrdersUseCaseProviders,
    OrderExpiryJob,
  ],
  exports: [GET_ORDER_FOR_PAYMENT, MARK_ORDER_PAID, MARK_ORDER_PAYMENT_FAILED],
})
export class OrdersModule {}
