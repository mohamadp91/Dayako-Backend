import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { PromotionsModule } from '@api/promotions/promotions.module'
import { SettingsModule } from '@api/settings/settings.module'
import { ShippingModule } from '@api/shipping/shipping.module'
import { UsersModule } from '@api/users/users.module'
import { DatabaseModule } from '@common/db'
import { StorageModule } from '@common/storage'

import {
  EXPORT_ORDER_ROWS,
  FIND_DELIVERED_ITEM,
  GET_ORDER_FOR_PAYMENT,
  GET_ORDER_STATS,
  LIST_COMMISSION_ORDERS,
  LIST_DELIVERED_ITEMS,
  MARK_ORDER_PAID,
  MARK_ORDER_PAYMENT_FAILED,
} from './application'
import {
  ADDRESS_BOOK,
  CART_REPOSITORY,
  CartRepository,
  CatalogProductAdapter,
  COUPON_SERVICE,
  ConfigOrdersSettings,
  ORDER_REPOSITORY,
  ORDERS_SETTINGS,
  OrderRepository,
  OrdersUseCaseProviders,
  PRODUCT_CATALOG,
  PromotionsCouponAdapter,
  SettingsOrdersSettings,
  SHIPPING_SERVICE,
  ShippingServiceAdapter,
  UsersAddressAdapter,
} from './infrastructure'
import {
  AdminOrdersController,
  BestSellerJob,
  CartController,
  OrderExpiryJob,
  OrdersController,
} from './presentation'

@Module({
  imports: [
    DatabaseModule,
    StorageModule,
    CatalogModule,
    UsersModule,
    ShippingModule,
    PromotionsModule,
    SettingsModule,
  ],
  controllers: [CartController, OrdersController, AdminOrdersController],
  providers: [
    { provide: CART_REPOSITORY, useClass: CartRepository },
    { provide: ORDER_REPOSITORY, useClass: OrderRepository },
    { provide: PRODUCT_CATALOG, useClass: CatalogProductAdapter },
    { provide: ADDRESS_BOOK, useClass: UsersAddressAdapter },
    { provide: SHIPPING_SERVICE, useClass: ShippingServiceAdapter },
    ConfigOrdersSettings,
    { provide: ORDERS_SETTINGS, useClass: SettingsOrdersSettings },
    { provide: COUPON_SERVICE, useClass: PromotionsCouponAdapter },
    ...OrdersUseCaseProviders,
    OrderExpiryJob,
    BestSellerJob,
  ],
  exports: [
    GET_ORDER_FOR_PAYMENT,
    MARK_ORDER_PAID,
    MARK_ORDER_PAYMENT_FAILED,
    LIST_COMMISSION_ORDERS,
    FIND_DELIVERED_ITEM,
    LIST_DELIVERED_ITEMS,
    GET_ORDER_STATS,
    EXPORT_ORDER_ROWS,
  ],
})
export class OrdersModule {}
