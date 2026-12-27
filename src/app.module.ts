import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { HealthModule } from '@api/health/health.module'
import { OrdersModule } from '@api/orders/orders.module'
import { PaymentsModule } from '@api/payments/payments.module'
import { PromotionsModule } from '@api/promotions/promotions.module'
import { ReviewsModule } from '@api/reviews/reviews.module'
import { SessionModule } from '@api/session/session.module'
import { ShippingModule } from '@api/shipping/shipping.module'
import { UsersModule } from '@api/users/users.module'
import { CustomConfigModule } from '@common/configuration'
import { AppI18nModule } from '@common/i18n'
import { AppLoggerModule } from '@common/logger'
import { CustomThrottlerModule } from '@common/security'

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
    ShippingModule,
    OrdersModule,
    PaymentsModule,
    PromotionsModule,
    ReviewsModule,
  ],
})
export class AppModule {}
