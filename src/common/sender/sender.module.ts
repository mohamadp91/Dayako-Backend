import { Module } from '@nestjs/common'

import type { AppConfig, ConfigProvider } from '@common/configuration'
import type { ILogger } from '@common/logger'

import { APP_CONFIG, APP_LOGGER_SERVICE, CONFIG_PROVIDER, SMS_SENDER } from '../di/common.tokens'
import { HttpSmsSender } from './http-sms.sender'
import { LogSmsSender } from './log-sms.sender'
import { MemorySmsSender } from './memory-sms.sender'
import type { ISmsSender } from './sms-sender.interface'

@Module({
  providers: [
    {
      provide: SMS_SENDER,
      inject: [APP_CONFIG, APP_LOGGER_SERVICE, CONFIG_PROVIDER],
      useFactory: (config: AppConfig, logger: ILogger, settings: ConfigProvider): ISmsSender => {
        switch (config.smsDriver) {
          case 'memory':
            return new MemorySmsSender()
          case 'log':
            return new LogSmsSender(logger)
          case 'http': {
            if (!config.smsHttp) throw new Error('SMS_HTTP_URL is required when SMS_DRIVER is http')
            return new HttpSmsSender(config.smsHttp, () => settings.getOptional('SMS_API_KEY'))
          }
          default: {
            const unreachable: never = config.smsDriver
            throw new Error(`Unsupported SMS driver: ${String(unreachable)}`)
          }
        }
      },
    },
  ],
  exports: [SMS_SENDER],
})
export class SenderModule {}
