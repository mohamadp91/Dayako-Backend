import { Global, Module } from '@nestjs/common'
import { LoggerModule } from 'nestjs-pino'

import type { AppConfig } from '@common/configuration'
import { APP_CONFIG, APP_LOGGER_SERVICE } from '@common/di'

import { AppLoggerService } from './app-logger.service'
import { buildPinoOptions } from './pino.options'

@Global()
@Module({
  imports: [
    LoggerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => ({
        pinoHttp: buildPinoOptions({
          level: config.logLevel,
          appName: config.appName,
          pretty: config.nodeEnv === 'development',
        }),
      }),
    }),
  ],
  providers: [{ provide: APP_LOGGER_SERVICE, useClass: AppLoggerService }],
  exports: [APP_LOGGER_SERVICE],
})
export class AppLoggerModule {}
