import { createToken } from '@common/di'

import type { ICatalogPrices, IPromotionsSettings } from '../../application'
import type {
  ICouponRepository,
  IRedemptionRepository,
  ITimedDiscountRepository,
} from '../../domain'
export const COUPON_REPOSITORY = createToken<ICouponRepository>('PROMOTIONS_COUPON_REPOSITORY')
export const REDEMPTION_REPOSITORY = createToken<IRedemptionRepository>(
  'PROMOTIONS_REDEMPTION_REPOSITORY',
)
export const DISCOUNT_REPOSITORY = createToken<ITimedDiscountRepository>(
  'PROMOTIONS_DISCOUNT_REPOSITORY',
)
export const CATALOG_PRICES = createToken<ICatalogPrices>('PROMOTIONS_CATALOG_PRICES')
export const PROMOTIONS_SETTINGS = createToken<IPromotionsSettings>('PROMOTIONS_SETTINGS')
