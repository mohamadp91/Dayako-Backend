import { afterEach, describe, expect, it } from '@jest/globals'

import { type TestContext, testContextE2e } from '../test-context.e2e'

describe('Foundation: configuration (e2e)', () => {
  const snapshot = { ...process.env }
  afterEach(() => {
    for (const key of Object.keys(process.env)) if (!(key in snapshot)) delete process.env[key]
    Object.assign(process.env, snapshot)
  })

  it('boots with a valid configuration', async () => {
    const ctx: TestContext = await testContextE2e()
    await ctx.app.close()
  })

  it('refuses to start in production without required settings, naming keys but never values', async () => {
    Object.assign(process.env, {
      NODE_ENV: 'production',
      DB: 'postgres',
      DB_HOST: 'db.internal',
      DB_PORT: '5432',
      DB_NAME: 'dayako',
      DB_APP_USERNAME: 'dayako_app',
      DB_PASSWORD: 'super-secret-value',
    })
    delete process.env.FRONTEND_URL

    const error = await testContextE2e().catch((reason: unknown) => reason)
    expect(error).toBeInstanceOf(Error)
    const message = (error as Error).message
    expect(message).toContain('Invalid configuration')
    expect(message).toContain('FRONTEND_URL')
    expect(message).toContain('POSTGRES_CA_PATH')
    expect(message).toContain('DB_PASSWORD')
    expect(message).not.toContain('super-secret-value')
  })

  it('refuses PGlite in production', async () => {
    Object.assign(process.env, { NODE_ENV: 'production', DB: 'pglite' })
    const error = await testContextE2e().catch((reason: unknown) => reason)
    expect((error as Error).message).toContain('DB must be postgres in production')
  })

  it('refuses an unsupported database engine', async () => {
    process.env.DB = 'mysql'
    const error = await testContextE2e().catch((reason: unknown) => reason)
    expect((error as Error).message).toContain('DB')
  })
})
