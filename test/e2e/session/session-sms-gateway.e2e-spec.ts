import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, afterEach, beforeAll, describe, expect, it } from '@jest/globals'

import { anonymousApi, expectError, expectOk, randomMobile, withEnv } from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

interface Received {
  method: string
  url: string
  headers: Record<string, string | string[] | undefined>
  body: string
}

describe('Session: login codes through the generic HTTP SMS gateway (e2e)', () => {
  const snapshot = { ...process.env }
  const received: Received[] = []
  let reply = { status: 200, body: '{"status":"ok"}', delayMs: 0 }
  let gateway: Server
  let ctx: TestContext

  beforeAll(async () => {
    // A stand-in for any SMS provider: it records requests and answers as told.
    gateway = createServer((req, res) => {
      const chunks: Buffer[] = []
      req.on('data', (chunk: Buffer) => chunks.push(chunk))
      req.on('end', () => {
        received.push({
          method: req.method ?? '',
          url: req.url ?? '',
          headers: req.headers,
          body: Buffer.concat(chunks).toString('utf8'),
        })
        setTimeout(() => {
          res.statusCode = reply.status
          res.end(reply.body)
        }, reply.delayMs)
      })
    })
    await new Promise<void>((resolve) => gateway.listen(0, '127.0.0.1', resolve))
    const { port } = gateway.address() as AddressInfo

    Object.assign(process.env, {
      SMS_DRIVER: 'http',
      SMS_HTTP_URL: `http://127.0.0.1:${port}/v1/send`,
      SMS_HTTP_METHOD: 'POST',
      SMS_HTTP_CONTENT_TYPE: 'json',
      SMS_HTTP_HEADERS: '{"Authorization":"Bearer {apiKey}"}',
      SMS_HTTP_BODY: '{"to":"{to}","text":"{text}","from":"{sender}"}',
      SMS_HTTP_SUCCESS_PATTERN: '"status":"ok"',
      SMS_HTTP_TIMEOUT_MS: '700',
      SMS_SENDER_NUMBER: '3000500',
      SMS_API_KEY: 'gateway-secret-key',
    })
    ctx = await testContextE2e()
  })

  afterEach(() => {
    received.length = 0
    reply = { status: 200, body: '{"status":"ok"}', delayMs: 0 }
  })

  afterAll(async () => {
    await ctx.app.close()
    gateway.closeAllConnections()
    await new Promise((resolve) => gateway.close(resolve))
    for (const key of Object.keys(process.env)) if (!(key in snapshot)) delete process.env[key]
    Object.assign(process.env, snapshot)
  })

  const ask = (mobile: string) => anonymousApi(ctx).post('/auth/otp/request', { mobile })

  it('delivers the code through the configured gateway and the code logs the user in', async () => {
    const mobile = randomMobile()
    const asked = await ask(mobile)
    expectOk(asked, 200, 'SESSION_OTP_REQUEST_SUCCESS')

    expect(received).toHaveLength(1)
    const [call] = received
    expect(call?.method).toBe('POST')
    expect(call?.url).toBe('/v1/send')
    expect(call?.headers.authorization).toBe('Bearer gateway-secret-key')
    expect(String(call?.headers['content-type'])).toContain('application/json')
    const sent = JSON.parse(call?.body ?? '{}')
    expect(sent).toEqual({ to: mobile, text: expect.stringMatching(/\d{6}/), from: '3000500' })

    const code = /\d{6}/.exec(sent.text)?.[0]
    expect(asked.body).not.toContain(code ?? 'no-code')
    const api = anonymousApi(ctx)
    expectOk(await api.post('/auth/otp/verify', { mobile, code }), 200, 'SESSION_LOGIN_SUCCESS')
    expect((await api.get('/me')).json().data.mobile).toBe(mobile)
  })

  it('answers 503 without a cooldown when the gateway refuses, and never leaks the key', async () => {
    const mobile = randomMobile()
    await withEnv({ OTP_RESEND_COOLDOWN_SECONDS: '60' }, async () => {
      reply = { status: 500, body: 'internal error', delayMs: 0 }
      const failed = await ask(mobile)
      expectError(failed, 503, 'SESSION_SMS_UNAVAILABLE')
      expect(failed.body).not.toContain('gateway-secret-key')

      reply = { status: 200, body: '{"status":"ok"}', delayMs: 0 }
      expectOk(await ask(mobile), 200, 'SESSION_OTP_REQUEST_SUCCESS') // nothing was delivered, so no cooldown
    })
  })

  it('answers 503 when the gateway is too slow', async () => {
    reply = { status: 200, body: '{"status":"ok"}', delayMs: 1500 }
    expectError(await ask(randomMobile()), 503, 'SESSION_SMS_UNAVAILABLE')
  })

  it('treats a 200 that does not match the success pattern as a failure', async () => {
    reply = { status: 200, body: '{"status":"error"}', delayMs: 0 }
    expectError(await ask(randomMobile()), 503, 'SESSION_SMS_UNAVAILABLE')
  })
})
