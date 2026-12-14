import { NestFactory } from '@nestjs/core'
import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import { Logger } from 'nestjs-pino'

import { readBootstrapConfig } from '@common/configuration'

import { AppModule } from './app.module'
import { configureApp, createFastifyAdapter } from './configure-app'

async function bootstrap(): Promise<void> {
  const config = readBootstrapConfig()
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    createFastifyAdapter(config),
    { bufferLogs: true },
  )
  app.useLogger(app.get(Logger))
  await configureApp(app)
  await app.listen({ port: config.port, host: config.host })
}

bootstrap().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : 'Startup failed'}\n`)
  process.exit(1)
})
