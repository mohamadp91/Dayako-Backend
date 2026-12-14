import { join } from 'node:path'
import { Module } from '@nestjs/common'
import { AcceptLanguageResolver, HeaderResolver, I18nModule } from 'nestjs-i18n'

import type { AppConfig } from '@common/configuration'
import { APP_CONFIG } from '@common/di'

@Module({
  imports: [
    I18nModule.forRootAsync({
      inject: [APP_CONFIG],
      resolvers: [
        { use: HeaderResolver, options: ['x-lang', 'x-custom-lang'] },
        AcceptLanguageResolver,
      ],
      useFactory: (config: AppConfig) => ({
        fallbackLanguage: config.defaultLocale,
        loaderOptions: { path: join(__dirname), watch: false },
      }),
    }),
  ],
})
export class AppI18nModule {}
