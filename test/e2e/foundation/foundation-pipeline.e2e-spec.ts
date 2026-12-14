import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import {
  type Api,
  anonymousApi,
  expectError,
  expectOk,
  expectValidationError,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'
import { FoundationProbeModule } from './probe.module'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

describe('Foundation: response pipeline (e2e)', () => {
  let ctx: TestContext
  let api: Api

  beforeAll(async () => {
    ctx = await testContextE2e([FoundationProbeModule])
    api = anonymousApi(ctx)
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  describe('success envelope', () => {
    it('answers 201 with the exact data when a resource is created', async () => {
      const res = await api.post('/probe/items', { name: 'قطعه', quantity: 2 })
      expectOk(res, 201, 'PROBE_CREATED')
      expect(res.json().data).toEqual({ name: 'قطعه', quantity: 2 })
      expect(res.json().path).toBe('/api/v1/probe/items')
    })

    it('answers 200 for a POST that returns the default status', async () => {
      expectOk(await api.post('/probe/actions'), 200, 'PROBE_ACTION')
    })

    it('applies headers and cookies from the SuccessResponse', async () => {
      const res = await api.post('/probe/cookie')
      expectOk(res, 200, 'PROBE_COOKIE')
      expect(res.headers['x-probe']).toBe('yes')
      expect(String(res.headers['set-cookie'])).toContain('probe=1')
    })
  })

  describe('validation', () => {
    it.each([
      ['a missing name', { quantity: 1 }],
      ['an empty name', { name: '', quantity: 1 }],
      ['a name that is too long', { name: 'x'.repeat(11), quantity: 1 }],
      ['a quantity sent as text', { name: 'ok', quantity: '1' }],
      ['a quantity below 1', { name: 'ok', quantity: 0 }],
      ['an unknown field', { name: 'ok', quantity: 1, admin: true }],
    ])('rejects %s', async (_label, body) => {
      expectValidationError(await api.post('/probe/items', body))
    })
  })

  describe('errors', () => {
    it('maps an AppError to its stable code and status', async () => {
      expectError(await api.get('/probe/conflict'), 409, 'PROBE_CONFLICT')
    })

    it('maps a Nest HttpException to a translated default', async () => {
      expectError(await api.get('/probe/forbidden'), 403, 'FORBIDDEN')
    })

    it('answers 404 for an unknown route', async () => {
      expectError(await api.get('/does-not-exist'), 404, 'NOT_FOUND')
    })

    it('hides internals when something unexpected is thrown', async () => {
      const res = await api.get('/probe/crash')
      expectError(res, 500, 'INTERNAL_SERVER_ERROR')
      expect(res.body).not.toContain('hunter2')
      expect(res.body).not.toContain('secret internal detail')
    })
  })

  describe('localization', () => {
    const missingName = { quantity: 1 }

    it('uses Persian when no language is asked for', async () => {
      const res = await api.post('/probe/items', missingName)
      expect(res.json().message).toBe('name الزامی است')
    })

    it('honors x-lang', async () => {
      const res = await api.post('/probe/items', missingName, { 'x-lang': 'en' })
      expect(res.json().message).toBe('name is required')
    })

    it('honors Accept-Language', async () => {
      const res = await api.post('/probe/items', missingName, { 'accept-language': 'en' })
      expect(res.json().message).toBe('name is required')
    })

    it('falls back to the default for an unsupported language', async () => {
      const res = await api.post('/probe/items', missingName, { 'x-lang': 'de' })
      expect(res.json().message).toBe('name الزامی است')
    })

    it('translates error messages in both locales', async () => {
      const fa = await api.get('/probe/conflict', { 'x-lang': 'fa' })
      const en = await api.get('/probe/conflict', { 'x-lang': 'en' })
      expect(fa.json().message).toBe('درخواست با وضعیت فعلی تعارض دارد.')
      expect(en.json().message).toBe(
        'The request conflicts with the current state of the resource.',
      )
    })
  })

  describe('request id', () => {
    it('echoes a well-formed id', async () => {
      const res = await api.get('/does-not-exist', { 'x-request-id': 'abc-123_DEF' })
      expect(res.headers['x-request-id']).toBe('abc-123_DEF')
    })

    it('replaces a malformed id', async () => {
      const res = await api.get('/does-not-exist', { 'x-request-id': 'bad id!' })
      expect(res.headers['x-request-id']).toMatch(UUID)
    })

    it('generates one when none is sent', async () => {
      expect((await api.get('/does-not-exist')).headers['x-request-id']).toMatch(UUID)
    })
  })
})
