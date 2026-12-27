import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { OrdersModule } from '@api/orders/orders.module'
import { UsersModule } from '@api/users/users.module'
import { DatabaseModule } from '@common/db'
import { StorageModule } from '@common/storage'

import {
  CatalogProductDirectoryAdapter,
  ConfigReviewsSettings,
  DELIVERED_ITEMS,
  OrdersDeliveredItemsAdapter,
  PRODUCT_DIRECTORY,
  REVIEW_REPOSITORY,
  REVIEWS_SETTINGS,
  ReviewRepository,
  ReviewsUseCaseProviders,
  USER_NAMES_PORT,
  UsersNamesAdapter,
} from './infrastructure'
import {
  AdminReviewsController,
  MyReviewsController,
  ProductReviewsController,
  ReviewFeedbackController,
} from './presentation'

@Module({
  imports: [DatabaseModule, StorageModule, OrdersModule, CatalogModule, UsersModule],
  controllers: [
    ProductReviewsController,
    MyReviewsController,
    ReviewFeedbackController,
    AdminReviewsController,
  ],
  providers: [
    { provide: REVIEW_REPOSITORY, useClass: ReviewRepository },
    { provide: DELIVERED_ITEMS, useClass: OrdersDeliveredItemsAdapter },
    { provide: PRODUCT_DIRECTORY, useClass: CatalogProductDirectoryAdapter },
    { provide: USER_NAMES_PORT, useClass: UsersNamesAdapter },
    { provide: REVIEWS_SETTINGS, useClass: ConfigReviewsSettings },
    ...ReviewsUseCaseProviders,
  ],
})
export class ReviewsModule {}
