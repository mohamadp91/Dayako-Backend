import cors from '@fastify/cors'
import type { NestFastifyApplication } from '@nestjs/platform-fastify'

import type { AppConfig } from '@common/configuration'
import { ForbiddenError } from '@common/errors'

export class CorsNotAllowedError extends ForbiddenError {
  constructor() {
    super({ message: 'errors.corsNotAllowed', code: 'CORS_NOT_ALLOWED' })
  }
}

export async function applyCors(
  app: NestFastifyApplication,
  config: Pick<AppConfig, 'nodeEnv' | 'frontendUrl' | 'frontendUrlDev'>,
): Promise<void> {
  const allowed = new Set<string>()
  if (config.frontendUrl) allowed.add(config.frontendUrl)
  if (config.nodeEnv !== 'production' && config.frontendUrlDev) allowed.add(config.frontendUrlDev)

  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin || allowed.has(origin)) return callback(null, true)
      return callback(new CorsNotAllowedError(), false)
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-csrf-token',
      'x-lang',
      'x-custom-lang',
      'idempotency-key',
    ],
  })
}
