import { randomUUID } from 'node:crypto'
import { expect, jest } from '@jest/globals'
import type { LightMyRequestResponse } from 'fastify'
import type { InjectOptions } from 'light-my-request'

import type { UserRole } from '@api/users/domain'
import { SMS_SENDER } from '@common/di'
import type { MemorySmsSender } from '@common/sender'

import type { TestContext } from '../e2e/test-context.e2e'

export const API_PREFIX = '/api/v1'
export const ADMIN_MOBILE = process.env.ADMIN_BOOTSTRAP_MOBILE ?? '09120000001'

type Headers = Record<string, string>

/** An in-process client with a cookie jar. It sends the CSRF header like the frontend does. */
export class Api {
  csrfToken: string | undefined

  constructor(
    private readonly ctx: TestContext,
    private readonly jar = new Map<string, string>(),
    private sendCsrf = true,
  ) {}

  async request(
    method: NonNullable<InjectOptions['method']>,
    url: string,
    body?: unknown,
    headers: Headers = {},
  ): Promise<LightMyRequestResponse> {
    const cookie = [...this.jar].map(([name, value]) => `${name}=${value}`).join('; ')
    const res = await this.ctx.app.inject({
      method,
      url: `${API_PREFIX}${url}`,
      payload: body as Record<string, unknown> | undefined,
      headers: {
        ...(cookie ? { cookie } : {}),
        ...(this.sendCsrf && this.csrfToken ? { 'x-csrf-token': this.csrfToken } : {}),
        ...headers,
      },
    })
    for (const set of res.cookies) {
      if (set.value === '' || set.maxAge === 0) this.jar.delete(set.name)
      else this.jar.set(set.name, set.value)
    }
    try {
      const token = res.json()?.data?.csrfToken
      if (typeof token === 'string') this.csrfToken = token
    } catch {
      // not a JSON body
    }
    return res
  }

  get(url: string, headers?: Headers) {
    return this.request('GET', url, undefined, headers)
  }

  post(url: string, body?: unknown, headers?: Headers) {
    return this.request('POST', url, body, headers)
  }

  put(url: string, body?: unknown, headers?: Headers) {
    return this.request('PUT', url, body, headers)
  }

  patch(url: string, body?: unknown, headers?: Headers) {
    return this.request('PATCH', url, body, headers)
  }

  delete(url: string, headers?: Headers) {
    return this.request('DELETE', url, undefined, headers)
  }

  cookie(name: string): string | undefined {
    return this.jar.get(name)
  }

  /** Same cookies and CSRF token, independent from now on (a stolen or stale copy). */
  clone(): Api {
    const copy = new Api(this.ctx, new Map(this.jar), this.sendCsrf)
    copy.csrfToken = this.csrfToken
    return copy
  }

  withoutCsrf(): Api {
    const copy = this.clone()
    copy.sendCsrf = false
    return copy
  }

  withCsrf(token: string): Api {
    const copy = this.clone()
    copy.sendCsrf = true
    copy.csrfToken = token
    return copy
  }
}

export const anonymousApi = (ctx: TestContext): Api => new Api(ctx)
export const apiWithoutCsrf = (session: { api: Api }): Api => session.api.withoutCsrf()

export const uid = (): string => randomUUID().slice(0, 8)
export const randomId = (): string => randomUUID()
export const randomMobile = (): string =>
  `09${Math.floor(Math.random() * 1e9)
    .toString()
    .padStart(9, '0')}`
export const toPersianDigits = (value: string): string =>
  value.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)] ?? digit)

export function smsCodeFor(ctx: TestContext, mobile: string): string {
  const text = ctx.app.get<MemorySmsSender>(SMS_SENDER).lastFor(mobile)
  const code = /\d{6}/.exec(text ?? '')?.[0]
  if (!code) throw new Error('No SMS code was sent')
  return code
}

/** The real login flow: ask for a code, read it from the memory SMS driver, verify it. */
export async function loginAs(ctx: TestContext, mobile: string): Promise<Api> {
  const api = new Api(ctx)
  expect((await api.post('/auth/otp/request', { mobile })).statusCode).toBe(200)
  const code = smsCodeFor(ctx, mobile)
  expect((await api.post('/auth/otp/verify', { mobile, code })).statusCode).toBe(200)
  return api
}

export interface TestSession {
  api: Api
  mobile: string
  userId: string
}

export async function createUserSession(
  ctx: TestContext,
  role: UserRole = 'customer',
): Promise<TestSession> {
  const mobile = randomMobile()
  if (role !== 'customer') {
    const admin = await loginAs(ctx, ADMIN_MOBILE)
    expect((await admin.post('/admin/staff', { mobile, role })).statusCode).toBe(201)
  }
  const api = await loginAs(ctx, mobile)
  const me = await api.get('/me')
  return { api, mobile, userId: me.json().data.id }
}

export async function withEnv<T>(vars: Record<string, string>, fn: () => Promise<T>): Promise<T> {
  const previous = Object.fromEntries(Object.keys(vars).map((key) => [key, process.env[key]]))
  Object.assign(process.env, vars)
  try {
    return await fn()
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
}

const NOT_FAKED = [
  'hrtime',
  'nextTick',
  'performance',
  'queueMicrotask',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'requestIdleCallback',
  'cancelIdleCallback',
  'setImmediate',
  'clearImmediate',
  'setInterval',
  'clearInterval',
  'setTimeout',
  'clearTimeout',
] as const

/** Moves only the clock (Date) forward; timers and I/O stay real. Never sleep in tests. */
export async function withNowPlus<T>(ms: number, fn: () => Promise<T>): Promise<T> {
  jest.useFakeTimers({ now: Date.now() + ms, doNotFake: [...NOT_FAKED] })
  try {
    return await fn()
  } finally {
    jest.useRealTimers()
  }
}

export function expectOk(res: LightMyRequestResponse, status: number, code: string): void {
  expect(res.statusCode).toBe(status)
  const body = res.json()
  expect(body.code).toBe(code)
  expect(Object.keys(body)).toEqual(
    expect.arrayContaining(['message', 'code', 'timestamp', 'path', 'data']),
  )
  expect(typeof body.message).toBe('string')
  expect(body.message).not.toMatch(/^(common|errors)\./) // a raw key means a missing translation
}

export function expectError(res: LightMyRequestResponse, status: number, code: string): void {
  expect(res.statusCode).toBe(status)
  const body = res.json()
  expect(body.code).toBe(code)
  expect(Object.keys(body).sort()).toEqual(['code', 'message', 'path', 'timestamp'])
  expect(body.message).not.toMatch(/^(common|errors)\./)
}

export const expectValidationError = (res: LightMyRequestResponse): void =>
  expectError(res, 400, 'VALIDATION_ERROR')
