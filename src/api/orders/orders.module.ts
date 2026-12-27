import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { PromotionsModule } from '@api/promotions/promotions.module'
import { ShippingModule } from '@api/shipping/shipping.module'
import { UsersModule } from '@api/users/users.module'
import { DatabaseModule } from '@common/db'
import { StorageModule } from '@common/storage'

import {
  FIND_DELIVERED_ITEM,
  GET_ORDER_FOR_PAYMENT,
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
  ],
  controllers: [CartController, OrdersController, AdminOrdersController],
  providers: [
    { provide: CART_REPOSITORY, useClass: CartRepository },
    { provide: ORDER_REPOSITORY, useClass: OrderRepository },
    { provide: PRODUCT_CATALOG, useClass: CatalogProductAdapter },
    { provide: ADDRESS_BOOK, useClass: UsersAddressAdapter },
    { provide: SHIPPING_SERVICE, useClass: ShippingServiceAdapter },
    { provide: ORDERS_SETTINGS, useClass: ConfigOrdersSettings },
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
  ],
})
export class OrdersModule {}
