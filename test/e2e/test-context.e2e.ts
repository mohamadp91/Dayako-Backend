import type { ModuleMetadata } from '@nestjs/common'
import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import { Test } from '@nestjs/testing'

import { AppModule } from '../../src/app.module'
import { readBootstrapConfig } from '../../src/common/configuration'
import { configureApp, createFastifyAdapter } from '../../src/configure-app'

export interface TestContext {
  app: NestFastifyApplication
}

/** Builds the app exactly as production does, including configureApp. */
export async function testContextE2e(
  extraImports: ModuleMetadata['imports'] = [],
): Promise<TestContext> {
  const config = readBootstrapConfig()
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule, ...extraImports],
  }).compile()
  const app = moduleRef.createNestApplication<NestFastifyApplication>(createFastifyAdapter(config))
  await configureApp(app)
  await app.init()
  await app.getHttpAdapter().getInstance().ready()
  return { app }
}
