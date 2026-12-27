import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { DatabaseModule } from '@common/db'

import { QUOTE_COUPON, REDEEM_COUPON, RELEASE_COUPON } from './application'
import {
  CATALOG_PRICES,
  CatalogPricesAdapter,
  COUPON_REPOSITORY,
  ConfigPromotionsSettings,
  CouponRepository,
  DISCOUNT_REPOSITORY,
  PROMOTIONS_SETTINGS,
  PromotionsUseCaseProviders,
  REDEMPTION_REPOSITORY,
  RedemptionRepository,
  TimedDiscountRepository,
} from './infrastructure'
import {
  AdminCouponsController,
  AdminDiscountsController,
  DiscountScheduleJob,
  PromotionsController,
} from './presentation'

@Module({
  imports: [DatabaseModule, CatalogModule],
  controllers: [AdminCouponsController, AdminDiscountsController, PromotionsController],
  providers: [
    { provide: COUPON_REPOSITORY, useClass: CouponRepository },
    { provide: REDEMPTION_REPOSITORY, useClass: RedemptionRepository },
    { provide: DISCOUNT_REPOSITORY, useClass: TimedDiscountRepository },
    { provide: CATALOG_PRICES, useClass: CatalogPricesAdapter },
    { provide: PROMOTIONS_SETTINGS, useClass: ConfigPromotionsSettings },
    ...PromotionsUseCaseProviders,
    DiscountScheduleJob,
  ],
  exports: [QUOTE_COUPON, REDEEM_COUPON, RELEASE_COUPON],
})
export class PromotionsModule {}
