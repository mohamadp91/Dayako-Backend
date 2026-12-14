import { Global, Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { APP_CONFIG, CONFIG_PROVIDER } from '@common/di'

import { type AppConfig, envFilePath, loadAppConfig } from './app-config'
import type { ConfigProvider } from './config.provider'
import { NestConfigProvider } from './nest-config.provider'

@Global()
@Module({
  imports: [ConfigModule.forRoot({ cache: true, envFilePath: envFilePath() })],
  providers: [
    { provide: CONFIG_PROVIDER, useClass: NestConfigProvider },
    {
      provide: APP_CONFIG,
      inject: [CONFIG_PROVIDER],
      useFactory: (config: ConfigProvider): AppConfig =>
        loadAppConfig((key) => config.getOptional(key)),
    },
  ],
  exports: [CONFIG_PROVIDER, APP_CONFIG],
})
export class CustomConfigModule {}
