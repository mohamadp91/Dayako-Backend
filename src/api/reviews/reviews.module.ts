import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { OrdersModule } from '@api/orders/orders.module'
import { SettingsModule } from '@api/settings/settings.module'
import { UsersModule } from '@api/users/users.module'
import { DatabaseModule } from '@common/db'
import { StorageModule } from '@common/storage'

import { GET_REVIEW_STATS } from './application'
import {
  CatalogProductDirectoryAdapter,
  DELIVERED_ITEMS,
  OrdersDeliveredItemsAdapter,
  PRODUCT_DIRECTORY,
  REVIEW_REPOSITORY,
  REVIEWS_SETTINGS,
  ReviewRepository,
  ReviewsUseCaseProviders,
  SettingsReviewsSettings,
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
  imports: [
    DatabaseModule,
    OrdersModule,
    CatalogModule,
    StorageModule,
    UsersModule,
    SettingsModule,
  ],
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
    { provide: REVIEWS_SETTINGS, useClass: SettingsReviewsSettings },
    ...ReviewsUseCaseProviders,
  ],
  exports: [GET_REVIEW_STATS],
})
export class ReviewsModule {}
