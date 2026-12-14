import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import { expectError } from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'
import { FoundationProbeModule } from './probe.module'

describe('Foundation: headers and CORS (e2e)', () => {
  let ctx: TestContext
  beforeAll(async () => {
    ctx = await testContextE2e()
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  const live = (headers: Record<string, string> = {}) =>
    ctx.app.inject({ method: 'GET', url: '/health/live', headers })

  it('sets security headers', async () => {
    const res = await live()
    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['content-security-policy']).toContain("default-src 'self'")
  })

  it('allows the configured frontend origin with credentials', async () => {
    const res = await live({ origin: 'http://localhost:5173' })
    expect(res.statusCode).toBe(200)
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173')
    expect(res.headers['access-control-allow-credentials']).toBe('true')
  })

  it('lets requests without an Origin through', async () => {
    expect((await live()).statusCode).toBe(200)
  })

  it('rejects an unknown origin with a translated 403', async () => {
    expectError(await live({ origin: 'https://evil.example' }), 403, 'CORS_NOT_ALLOWED')
  })
})

describe('Foundation: rate limiting (e2e)', () => {
  let ctx: TestContext
  beforeAll(async () => {
    process.env.THROTTLE_ENABLED = 'true' // this suite enables throttling explicitly
    ctx = await testContextE2e([FoundationProbeModule])
  })
  afterAll(async () => {
    await ctx.app.close()
    process.env.THROTTLE_ENABLED = 'false'
  })

  it('answers 429 with Retry-After once a route limit is exceeded', async () => {
    const call = () => ctx.app.inject({ method: 'GET', url: '/api/v1/probe/limited' })
    for (let i = 0; i < 3; i++) expect((await call()).statusCode).toBe(200)
    const blocked = await call()
    expectError(blocked, 429, 'TOO_MANY_REQUESTS')
    expect(blocked.headers['retry-after']).toBeDefined()
  })

  it('never throttles the health endpoints', async () => {
    for (let i = 0; i < 120; i++) {
      const res = await ctx.app.inject({ method: 'GET', url: '/health/live' })
      expect(res.statusCode).toBe(200)
    }
  })
})
