import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'
import { DiscoveryModule, DiscoveryService, Reflector } from '@nestjs/core'

import { ACCESS_POLICY_KEY } from '@common/decorator'

import {
  Api,
  anonymousApi,
  createUserSession,
  expectError,
  expectOk,
  loginAs,
  withNowPlus,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

describe('Session: access control (e2e)', () => {
  let ctx: TestContext
  beforeAll(async () => {
    ctx = await testContextE2e([DiscoveryModule])
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  it('gives every route an explicit access policy', () => {
    const discovery = ctx.app.get(DiscoveryService)
    const reflector = ctx.app.get(Reflector)
    const missing: string[] = []
    for (const wrapper of discovery.getControllers()) {
      const instance = wrapper.instance as object | undefined
      if (!instance) continue
      const prototype = Object.getPrototypeOf(instance)
      for (const name of Object.getOwnPropertyNames(prototype)) {
        const handler = prototype[name]
        const isRoute =
          name !== 'constructor' &&
          typeof handler === 'function' &&
          Reflect.getMetadata('path', handler) !== undefined
        if (
          isRoute &&
          !reflector.getAllAndOverride(ACCESS_POLICY_KEY, [handler, prototype.constructor])
        ) {
          missing.push(`${prototype.constructor.name}.${name}`)
        }
      }
    }
    expect(missing).toEqual([])
  })

  it('gives one indistinguishable 401 for every authentication failure', async () => {
    const { api } = await createUserSession(ctx)
    const token = api.cookie('access_token') ?? ''
    const stale = api.clone()
    await api.post('/auth/logout')

    const outcomes = [
      await anonymousApi(ctx).get('/me'), // no cookie
      await new Api(ctx, new Map([['access_token', 'garbage']])).get('/me'),
      await new Api(ctx, new Map([['access_token', `${token.slice(0, -2)}xx`]])).get('/me'), // tampered
      await stale.get('/me'), // revoked session
      await withNowPlus(16 * 60_000, () => stale.get('/me')), // expired
    ]
    for (const res of outcomes) expectError(res, 401, 'SESSION_UNAUTHORIZED')
    expect(new Set(outcomes.map((res) => res.json().message)).size).toBe(1)
  })

  it('answers 401, not 400, when both the credential and the body are bad', async () => {
    expectError(await anonymousApi(ctx).patch('/me', {}), 401, 'SESSION_UNAUTHORIZED')
  })

  it('requires a CSRF token bound to the session on cookie-authenticated writes only', async () => {
    const a = await createUserSession(ctx)
    const b = await createUserSession(ctx)
    const body = { firstName: 'علی', lastName: 'رضایی' }

    expectError(await a.api.withoutCsrf().patch('/me', body), 403, 'SESSION_CSRF_INVALID')
    expectError(await a.api.withCsrf('not-a-token').patch('/me', body), 403, 'SESSION_CSRF_INVALID')
    expectError(
      await a.api.withCsrf(b.api.csrfToken ?? '').patch('/me', body),
      403,
      'SESSION_CSRF_INVALID',
    )
    expect((await a.api.patch('/me', body)).statusCode).toBe(200)
    expect((await a.api.withoutCsrf().get('/me')).statusCode).toBe(200) // reads need none
    expectOk(await a.api.get('/auth/csrf'), 200, 'SESSION_CSRF_SUCCESS')
  })

  it('ends a session at logout and clears the cookies', async () => {
    const { api } = await createUserSession(ctx)
    const stale = api.clone()
    expectOk(await api.post('/auth/logout'), 200, 'SESSION_LOGOUT_SUCCESS')
    expect(api.cookie('access_token')).toBeUndefined()
    expect(api.cookie('refresh_token')).toBeUndefined()
    expectError(await stale.get('/me'), 401, 'SESSION_UNAUTHORIZED')
    expectError(await stale.post('/auth/refresh'), 401, 'SESSION_INVALID_REFRESH')
  })

  it('ends every session of the user at logout-all', async () => {
    const first = await createUserSession(ctx)
    const second = await loginAs(ctx, first.mobile)
    expectOk(await first.api.post('/auth/logout-all'), 200, 'SESSION_LOGOUT_ALL_SUCCESS')
    expectError(await second.get('/me'), 401, 'SESSION_UNAUTHORIZED')
  })

  describe('refresh', () => {
    it('rotates the refresh token and keeps the session', async () => {
      const { api } = await createUserSession(ctx)
      const before = api.cookie('refresh_token')
      expectOk(await api.post('/auth/refresh'), 200, 'SESSION_REFRESH_SUCCESS')
      expect(api.cookie('refresh_token')).not.toBe(before)
      expect((await api.get('/me')).statusCode).toBe(200)
    })

    it('renews an expired access token with a valid refresh token', async () => {
      const { api } = await createUserSession(ctx)
      await withNowPlus(16 * 60_000, async () => {
        expectError(await api.get('/me'), 401, 'SESSION_UNAUTHORIZED')
        expectOk(await api.post('/auth/refresh'), 200, 'SESSION_REFRESH_SUCCESS')
        expect((await api.get('/me')).statusCode).toBe(200)
      })
    })

    it('treats an immediate replay as a concurrent refresh and keeps the session', async () => {
      const { api } = await createUserSession(ctx)
      const replay = api.clone()
      await api.post('/auth/refresh')
      expectError(await replay.post('/auth/refresh'), 409, 'SESSION_REFRESH_IN_PROGRESS')
      expect((await api.get('/me')).statusCode).toBe(200)
    })

    it('revokes the whole session when a rotated token is replayed after the grace window', async () => {
      const { api } = await createUserSession(ctx)
      const stolen = api.clone()
      await api.post('/auth/refresh')

      expectError(
        await withNowPlus(30_000, () => stolen.post('/auth/refresh')),
        401,
        'SESSION_INVALID_REFRESH',
      )
      expectError(await api.post('/auth/refresh'), 401, 'SESSION_INVALID_REFRESH') // the new token is dead too
      expectError(await api.get('/me'), 401, 'SESSION_UNAUTHORIZED')
    })

    it('rejects a refresh without a cookie', async () => {
      expectError(await anonymousApi(ctx).post('/auth/refresh'), 401, 'SESSION_INVALID_REFRESH')
    })
  })
})
