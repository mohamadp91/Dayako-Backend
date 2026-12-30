import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { ContentModule } from '@api/content/content.module'
import { DashboardModule } from '@api/dashboard/dashboard.module'
import { HealthModule } from '@api/health/health.module'
import { OrdersModule } from '@api/orders/orders.module'
import { PaymentsModule } from '@api/payments/payments.module'
import { PromotionsModule } from '@api/promotions/promotions.module'
import { RequestsModule } from '@api/requests/requests.module'
import { ReviewsModule } from '@api/reviews/reviews.module'
import { SessionModule } from '@api/session/session.module'
import { SettingsModule } from '@api/settings/settings.module'
import { ShippingModule } from '@api/shipping/shipping.module'
import { UsersModule } from '@api/users/users.module'
import { CustomConfigModule } from '@common/configuration'
import { AppI18nModule } from '@common/i18n'
import { AppLoggerModule } from '@common/logger'
import { CustomThrottlerModule } from '@common/security'
import { StorageModule } from '@common/storage'

@Module({
  imports: [
    CustomConfigModule,
    AppLoggerModule,
    AppI18nModule,
    CustomThrottlerModule,
    HealthModule,
    UsersModule,
    SessionModule,
    CatalogModule,
    ContentModule,
    DashboardModule,
    ShippingModule,
    OrdersModule,
    PaymentsModule,
    PromotionsModule,
    ReviewsModule,
    RequestsModule,
    SettingsModule,
    StorageModule,
  ],
})
export class AppModule {}
