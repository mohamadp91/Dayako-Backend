import { randomUUID } from 'node:crypto'
import { expect } from '@jest/globals'
import type { LightMyRequestResponse } from 'fastify'
import type { InjectOptions } from 'light-my-request'

import type { TestContext } from '../e2e/test-context.e2e'

export const API_PREFIX = '/api/v1'

type Headers = Record<string, string>

export class Api {
  constructor(
    private readonly ctx: TestContext,
    private readonly defaultHeaders: Headers = {},
  ) {}

  request(
    method: NonNullable<InjectOptions['method']>,
    url: string,
    body?: unknown,
    headers: Headers = {},
  ): Promise<LightMyRequestResponse> {
    return this.ctx.app.inject({
      method: method,
      url: `${API_PREFIX}${url}`,
      payload: body as Record<string, unknown> | undefined,
      headers: { ...this.defaultHeaders, ...headers },
    })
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
}

export const anonymousApi = (ctx: TestContext): Api => new Api(ctx)

export const uid = (): string => randomUUID().slice(0, 8)
export const randomId = (): string => randomUUID()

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
