import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { ContentModule } from '@api/content/content.module'
import { OrdersModule } from '@api/orders/orders.module'
import { PaymentsModule } from '@api/payments/payments.module'
import { RequestsModule } from '@api/requests/requests.module'
import { ReviewsModule } from '@api/reviews/reviews.module'

import {
  DASHBOARD_SOURCES,
  DashboardSourcesAdapter,
  DashboardUseCaseProviders,
} from './infrastructure'
import { AdminDashboardController } from './presentation'

@Module({
  imports: [
    OrdersModule,
    CatalogModule,
    PaymentsModule,
    ReviewsModule,
    RequestsModule,
    ContentModule,
  ],
  controllers: [AdminDashboardController],
  providers: [
    { provide: DASHBOARD_SOURCES, useClass: DashboardSourcesAdapter },
    ...DashboardUseCaseProviders,
  ],
})
export class DashboardModule {}
