import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { HealthModule } from '@api/health/health.module'
import { SessionModule } from '@api/session/session.module'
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
  ],
})
export class AppModule {}
