import type { IncomingMessage } from 'node:http'
import fastifyCookie from '@fastify/cookie'
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify'
import { I18nService } from 'nestjs-i18n'

import { ApiResponseInterceptor, takeSuccessStatus } from '@common/api'
import { type AppConfig } from '@common/configuration'
import { APP_CONFIG, APP_LOGGER_SERVICE } from '@common/di'
import { GlobalExceptionFilter } from '@common/errors'
import { type ILogger, resolveRequestId } from '@common/logger'
import { applyCors, applyHelmet } from '@common/security'

export const API_PREFIX = 'api/v1'

export function createFastifyAdapter(config: AppConfig): FastifyAdapter {
  return new FastifyAdapter({
    bodyLimit: config.bodyLimitBytes,
    trustProxy: config.trustProxy,
    requestTimeout: 30_000,
    genReqId: (raw: IncomingMessage) => {
      const id = resolveRequestId(raw.headers['x-request-id'])
      raw.headers['x-request-id'] = id
      return id
    },
  })
}

export async function configureApp(app: NestFastifyApplication): Promise<void> {
  const config = app.get<AppConfig>(APP_CONFIG)

  await applyHelmet(app, config.nodeEnv)
  await applyCors(app, config)
  await app.register(fastifyCookie)

  const fastify = app.getHttpAdapter().getInstance()
  fastify.addHook('onRequest', async (request, reply) => {
    reply.header('x-request-id', request.id)
  })
  fastify.addHook('onSend', async (request, reply, payload) => {
    const status = takeSuccessStatus(request)
    if (status !== undefined) reply.code(status)
    return payload
  })

  const i18n = app.get(I18nService)
  app.useGlobalInterceptors(new ApiResponseInterceptor(i18n, config.defaultLocale))
  app.useGlobalFilters(
    new GlobalExceptionFilter(i18n, app.get<ILogger>(APP_LOGGER_SERVICE), config.defaultLocale),
  )

  app.setGlobalPrefix(API_PREFIX, { exclude: ['health/live', 'health/ready'] })
  app.enableShutdownHooks()
}
