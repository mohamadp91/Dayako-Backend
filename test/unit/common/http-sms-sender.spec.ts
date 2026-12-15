import { describe, expect, it } from '@jest/globals'

import type { SmsHttpConfig } from '@common/configuration'
import { HttpSmsSender, SmsDeliveryError } from '@common/sender'

interface Call {
  url: string
  init: RequestInit
}

function fakeFetch(reply: { status?: number; body?: string; fail?: Error } = {}) {
  const calls: Call[] = []
  const fetcher = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} })
    if (reply.fail) throw reply.fail
    return new Response(reply.body ?? 'ok', { status: reply.status ?? 200 })
  }) as typeof fetch
  return { calls, fetcher }
}

const base: SmsHttpConfig = {
  url: 'https://sms.test/v1/send',
  method: 'POST',
  contentType: 'json',
  headers: {},
  timeoutMs: 5000,
}
const JSON_BODY = '{"to":"{to}","text":"{text}","from":"{sender}"}'
const TRICKY_TEXT = 'کد "۱۲۳۴۵۶"\nخط دوم \\ & = ?'

describe('HttpSmsSender (unit)', () => {
  it('sends JSON with every value escaped for JSON and the key in a header', async () => {
    const { calls, fetcher } = fakeFetch()
    const sender = new HttpSmsSender(
      {
        ...base,
        body: JSON_BODY,
        sender: '3000500',
        headers: { Authorization: 'Bearer {apiKey}' },
      },
      () => 'key-1',
      fetcher,
    )
    await sender.send('09123456789', TRICKY_TEXT)

    const [call] = calls
    expect(call?.url).toBe('https://sms.test/v1/send')
    expect(call?.init.method).toBe('POST')
    expect(JSON.parse(String(call?.init.body))).toEqual({
      to: '09123456789',
      text: TRICKY_TEXT,
      from: '3000500',
    })
    expect(call?.init.headers).toEqual({
      Authorization: 'Bearer key-1',
      'content-type': 'application/json; charset=utf-8',
    })
  })

  it('puts URL-encoded values in a GET query and sends no body', async () => {
    const { calls, fetcher } = fakeFetch()
    const sender = new HttpSmsSender(
      { ...base, method: 'GET', url: 'https://sms.test/send?key={apiKey}&to={to}&text={text}' },
      () => 'k&y',
      fetcher,
    )
    await sender.send('09123456789', TRICKY_TEXT)

    const url = new URL(calls[0]?.url ?? '')
    expect(url.searchParams.get('key')).toBe('k&y')
    expect(url.searchParams.get('to')).toBe('09123456789')
    expect(url.searchParams.get('text')).toBe(TRICKY_TEXT)
    expect(calls[0]?.init.body).toBeUndefined()
  })

  it('encodes a form body', async () => {
    const { calls, fetcher } = fakeFetch()
    const sender = new HttpSmsSender(
      { ...base, contentType: 'form', body: 'to={to}&text={text}' },
      () => undefined,
      fetcher,
    )
    await sender.send('09123456789', TRICKY_TEXT)

    const body = new URLSearchParams(String(calls[0]?.init.body))
    expect(body.get('text')).toBe(TRICKY_TEXT)
    expect(
      (calls[0] && (calls[0].init.headers as Record<string, string>))['content-type'],
    ).toContain('application/x-www-form-urlencoded')
  })

  it('keeps a content type the operator chose', async () => {
    const { calls, fetcher } = fakeFetch()
    const sender = new HttpSmsSender(
      {
        ...base,
        body: JSON_BODY,
        sender: 's',
        headers: { 'Content-Type': 'application/vnd.sms+json' },
      },
      () => undefined,
      fetcher,
    )
    await sender.send('09123456789', 'x')
    expect(calls[0]?.init.headers).toEqual({ 'Content-Type': 'application/vnd.sms+json' })
  })

  it('cannot be tricked into an extra header by a CR/LF in a secret', async () => {
    const { calls, fetcher } = fakeFetch()
    const sender = new HttpSmsSender(
      { ...base, body: JSON_BODY, sender: 's', headers: { Authorization: 'Bearer {apiKey}' } },
      () => 'abc\r\nX-Evil: 1',
      fetcher,
    )
    await sender.send('09123456789', 'x')
    const headers = calls[0]?.init.headers as Record<string, string>
    expect(headers.Authorization).toBe('Bearer abcX-Evil: 1')
    expect(headers.Authorization).not.toMatch(/[\r\n]/)
  })

  it('reads the key on every send, so a rotated secret applies at once', async () => {
    const { calls, fetcher } = fakeFetch()
    let key = 'old'
    const sender = new HttpSmsSender(
      { ...base, body: JSON_BODY, sender: 's', headers: { Authorization: 'Bearer {apiKey}' } },
      () => key,
      fetcher,
    )
    await sender.send('09123456789', 'x')
    key = 'new'
    await sender.send('09123456789', 'x')
    expect(
      calls.map((call) => (call.init.headers as Record<string, string>).Authorization),
    ).toEqual(['Bearer old', 'Bearer new'])
  })

  describe('failures never reveal secrets or the gateway answer', () => {
    const config = {
      ...base,
      body: JSON_BODY,
      sender: 's',
      headers: { Authorization: 'Bearer {apiKey}' },
    }

    it('rejects a non-2xx answer', async () => {
      const { fetcher } = fakeFetch({ status: 502, body: 'secret-key leaked here' })
      const error = await new HttpSmsSender(config, () => 'secret-key', fetcher)
        .send('09123456789', 'x')
        .catch((reason: unknown) => reason)
      expect(error).toBeInstanceOf(SmsDeliveryError)
      expect((error as Error).message).toContain('502')
      expect((error as Error).message).not.toContain('secret-key')
    })

    it('rejects an unreachable gateway and keeps the cause for the logs', async () => {
      const { fetcher } = fakeFetch({ fail: new Error('connect ECONNREFUSED') })
      const error = await new HttpSmsSender(config, () => 'k', fetcher)
        .send('09123456789', 'x')
        .catch((reason: unknown) => reason)
      expect(error).toBeInstanceOf(SmsDeliveryError)
      expect((error as Error).cause).toBeInstanceOf(Error)
    })

    it('rejects an answer that does not match the success pattern', async () => {
      const failing = fakeFetch({ body: '{"status":"error"}' })
      const sender = (fetcher: typeof fetch) =>
        new HttpSmsSender({ ...config, successPattern: '"status":"ok"' }, () => 'k', fetcher)
      await expect(sender(failing.fetcher).send('09123456789', 'x')).rejects.toBeInstanceOf(
        SmsDeliveryError,
      )

      const passing = fakeFetch({ body: '{"status":"ok"}' })
      await expect(sender(passing.fetcher).send('09123456789', 'x')).resolves.toBeUndefined()
    })
  })

  describe('refuses a configuration that cannot work, naming the setting', () => {
    const build = (options: Partial<SmsHttpConfig>, key?: string) => () =>
      new HttpSmsSender({ ...base, ...options }, () => key)

    it('needs the number and the text somewhere', () => {
      expect(build({ body: '{"x":1}' })).toThrow('{to} and {text}')
      expect(build({ url: 'https://sms.test/send?to={to}', body: undefined })).toThrow(
        '{to} and {text}',
      )
    })

    it('accepts the number in the URL and the text in the body', () => {
      expect(
        build({ url: 'https://sms.test/send?to={to}', body: '{"text":"{text}"}' }),
      ).not.toThrow()
    })

    it('needs a sender number when the templates use {sender}', () => {
      expect(build({ body: JSON_BODY })).toThrow('SMS_SENDER_NUMBER')
    })

    it('needs the API key when the templates use {apiKey}', () => {
      const options = {
        body: '{"to":"{to}","text":"{text}"}',
        headers: { Authorization: '{apiKey}' },
      }
      expect(build(options)).toThrow('SMS_API_KEY')
      expect(build(options, 'key')).not.toThrow()
    })
  })
})
