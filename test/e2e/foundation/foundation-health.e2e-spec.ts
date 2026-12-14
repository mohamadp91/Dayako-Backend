import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import { expectError, expectOk } from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

describe('Foundation: health (e2e)', () => {
  let ctx: TestContext
  beforeAll(async () => {
    ctx = await testContextE2e()
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  it('reports liveness outside the API prefix', async () => {
    const res = await ctx.app.inject({ method: 'GET', url: '/health/live' })
    expectOk(res, 200, 'HEALTH_LIVE')
    expect(res.json().data).toEqual({ status: 'ok' })
  })

  it('reports readiness when the database answers', async () => {
    const res = await ctx.app.inject({ method: 'GET', url: '/health/ready' })
    expectOk(res, 200, 'HEALTH_READY')
    expect(res.json().data).toEqual({ status: 'ok' })
  })

  it('does not leak dependency details', async () => {
    const res = await ctx.app.inject({ method: 'GET', url: '/health/ready' })
    expect(res.body).not.toMatch(/pglite|postgres|localhost|version/i)
  })

  it('does not serve health under the API prefix', async () => {
    const res = await ctx.app.inject({ method: 'GET', url: '/api/v1/health/live' })
    expectError(res, 404, 'NOT_FOUND')
  })
})
