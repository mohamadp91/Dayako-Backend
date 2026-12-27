import { createToken } from '@common/di'

import type {
  IDeliveredItems,
  IProductDirectory,
  IReviewsSettings,
  IUserNames,
} from '../../application'
import type { IReviewRepository } from '../../domain'

export const REVIEW_REPOSITORY = createToken<IReviewRepository>('REVIEWS_REVIEW_REPOSITORY')
export const DELIVERED_ITEMS = createToken<IDeliveredItems>('REVIEWS_DELIVERED_ITEMS')
export const PRODUCT_DIRECTORY = createToken<IProductDirectory>('REVIEWS_PRODUCT_DIRECTORY')
export const USER_NAMES_PORT = createToken<IUserNames>('REVIEWS_USER_NAMES')
export const REVIEWS_SETTINGS = createToken<IReviewsSettings>('REVIEWS_SETTINGS')
