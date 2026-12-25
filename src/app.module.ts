import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { HealthModule } from '@api/health/health.module'
import { OrdersModule } from '@api/orders/orders.module'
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
  ],
})
export class AppModule {}
