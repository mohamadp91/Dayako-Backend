import helmet, { type FastifyHelmetOptions } from '@fastify/helmet'
import type { NestFastifyApplication } from '@nestjs/platform-fastify'

import type { NodeEnv } from '@common/configuration'

const production: FastifyHelmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
    },
  },
}

const development: FastifyHelmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'self'"],
      connectSrc: ["'self'", 'http://localhost:*', 'ws://localhost:*'],
    },
  },
}

export async function applyHelmet(app: NestFastifyApplication, nodeEnv: NodeEnv): Promise<void> {
  await app.register(helmet, nodeEnv === 'production' ? production : development)
}
