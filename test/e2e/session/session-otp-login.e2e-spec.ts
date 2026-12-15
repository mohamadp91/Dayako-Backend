import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import {
  anonymousApi,
  createUserSession,
  expectError,
  expectOk,
  expectValidationError,
  randomMobile,
  smsCodeFor,
  toPersianDigits,
  withEnv,
  withNowPlus,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

describe('Session: OTP login (e2e)', () => {
  let ctx: TestContext
  beforeAll(async () => {
    ctx = await testContextE2e()
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  const ask = (mobile: string) => anonymousApi(ctx).post('/auth/otp/request', { mobile })
  const verify = (mobile: string, code: string) =>
    anonymousApi(ctx).post('/auth/otp/verify', { mobile, code })

  it('signs a new user in and sets HttpOnly cookies', async () => {
    const api = anonymousApi(ctx)
    const mobile = randomMobile()
    const asked = await api.post('/auth/otp/request', { mobile })
    expectOk(asked, 200, 'SESSION_OTP_REQUEST_SUCCESS')
    expect(asked.json().data).toEqual({ expiresInSeconds: 120, resendAfterSeconds: 0 })
    const code = smsCodeFor(ctx, mobile)
    expect(asked.body).not.toContain(code) // the code only travels by SMS

    const res = await api.post('/auth/otp/verify', { mobile, code })
    expectOk(res, 200, 'SESSION_LOGIN_SUCCESS')
    expect(res.json().data).toEqual({
      csrfToken: expect.any(String),
      accessTokenExpiresAt: expect.any(String),
      refreshTokenExpiresAt: expect.any(String),
    })
    for (const name of ['access_token', 'refresh_token']) {
      expect(res.cookies.find((cookie) => cookie.name === name)?.httpOnly).toBe(true)
    }
    expect((await api.get('/me')).json().data.mobile).toBe(mobile)
  })

  it('logs the same person into the same account every time', async () => {
    const { api, mobile, userId } = await createUserSession(ctx)
    await api.post('/auth/logout')
    await ask(mobile)
    const again = anonymousApi(ctx)
    await again.post('/auth/otp/verify', { mobile, code: smsCodeFor(ctx, mobile) })
    expect((await again.get('/me')).json().data.id).toBe(userId)
  })

  it('accepts Persian digits for the mobile and the code', async () => {
    const mobile = randomMobile()
    expectOk(await ask(toPersianDigits(mobile)), 200, 'SESSION_OTP_REQUEST_SUCCESS')
    const res = await verify(toPersianDigits(mobile), toPersianDigits(smsCodeFor(ctx, mobile)))
    expectOk(res, 200, 'SESSION_LOGIN_SUCCESS')
  })

  describe('validation', () => {
    it.each([
      ['a missing mobile', {}],
      ['a short mobile', { mobile: '0912' }],
      ['a landline', { mobile: '02112345678' }],
      ['an unknown field', { mobile: '09123456789', admin: true }],
    ])('rejects a code request with %s', async (_label, body) => {
      expectValidationError(await anonymousApi(ctx).post('/auth/otp/request', body))
    })

    it.each([
      ['a missing code', { mobile: '09123456789' }],
      ['a five-digit code', { mobile: '09123456789', code: '12345' }],
      ['a code with letters', { mobile: '09123456789', code: '12345a' }],
      ['a numeric code', { mobile: '09123456789', code: 123456 }],
    ])('rejects a verification with %s', async (_label, body) => {
      expectValidationError(await anonymousApi(ctx).post('/auth/otp/verify', body))
    })
  })

  describe('failures', () => {
    it('gives one indistinguishable error for every cause', async () => {
      const mobile = randomMobile()
      await ask(mobile)
      const code = smsCodeFor(ctx, mobile)
      const wrong = code === '000000' ? '000001' : '000000'

      const outcomes = [
        await verify(randomMobile(), '123456'), // never asked for a code
        await verify(mobile, wrong), // wrong code
        await withNowPlus(3 * 60_000, () => verify(mobile, code)), // expired
      ]
      for (const res of outcomes) expectError(res, 401, 'SESSION_INVALID_OTP')
      expect(new Set(outcomes.map((res) => res.json().message)).size).toBe(1)
    })

    it('accepts a code only once', async () => {
      const mobile = randomMobile()
      await ask(mobile)
      const code = smsCodeFor(ctx, mobile)
      expect((await verify(mobile, code)).statusCode).toBe(200)
      expectError(await verify(mobile, code), 401, 'SESSION_INVALID_OTP')
    })

    it('lets only one of two simultaneous verifications win', async () => {
      const mobile = randomMobile()
      await ask(mobile)
      const code = smsCodeFor(ctx, mobile)
      const results = await Promise.all([verify(mobile, code), verify(mobile, code)])
      expect(results.map((res) => res.statusCode).sort()).toEqual([200, 401])
    })

    it('burns a code after too many wrong attempts, even if the right one follows', async () => {
      const mobile = randomMobile()
      await withEnv({ OTP_MAX_ATTEMPTS: '2' }, () => ask(mobile))
      const code = smsCodeFor(ctx, mobile)
      const wrong = code === '000000' ? '000001' : '000000'
      await verify(mobile, wrong)
      await verify(mobile, wrong)
      expectError(await verify(mobile, code), 401, 'SESSION_INVALID_OTP')
    })
  })

  describe('abuse limits', () => {
    it('enforces the resend cooldown and releases it as time passes', async () => {
      const mobile = randomMobile()
      await withEnv({ OTP_RESEND_COOLDOWN_SECONDS: '60' }, async () => {
        expect((await ask(mobile)).statusCode).toBe(200)
        expectError(await ask(mobile), 429, 'SESSION_OTP_COOLDOWN')
        await withNowPlus(61_000, async () => expect((await ask(mobile)).statusCode).toBe(200))
      })
    })

    it('caps the codes sent to one mobile per hour', async () => {
      const mobile = randomMobile()
      await withEnv({ OTP_HOURLY_LIMIT: '2' }, async () => {
        expect((await ask(mobile)).statusCode).toBe(200)
        expect((await ask(mobile)).statusCode).toBe(200)
        expectError(await ask(mobile), 429, 'SESSION_OTP_RATE_LIMITED')
      })
    })
  })

  it('answers a blocked account only after the right code, with a stable code', async () => {
    const customer = await createUserSession(ctx)
    const admin = await createUserSession(ctx, 'admin')
    const blocked = await admin.api.patch(`/admin/users/${customer.userId}/status`, {
      status: 'blocked',
    })
    expect(blocked.statusCode).toBe(200)

    await ask(customer.mobile)
    const code = smsCodeFor(ctx, customer.mobile)
    expectError(await verify(customer.mobile, code), 403, 'USERS_USER_BLOCKED')
  })

  it('localizes the error in both languages', async () => {
    const body = { mobile: randomMobile(), code: '123456' }
    const fa = await anonymousApi(ctx).post('/auth/otp/verify', body, { 'x-lang': 'fa' })
    const en = await anonymousApi(ctx).post('/auth/otp/verify', body, { 'x-lang': 'en' })
    expect(fa.json().message).toBe('کد تأیید اشتباه است یا منقضی شده.')
    expect(en.json().message).toBe('The verification code is wrong or has expired.')
  })
})
