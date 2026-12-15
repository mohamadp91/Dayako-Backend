import { afterEach, describe, expect, it } from '@jest/globals'

import { testContextE2e } from '../test-context.e2e'

describe('Foundation: SMS configuration (e2e)', () => {
  const snapshot = { ...process.env }
  afterEach(() => {
    for (const key of Object.keys(process.env)) if (!(key in snapshot)) delete process.env[key]
    Object.assign(process.env, snapshot)
  })

  const bootError = async (vars: Record<string, string>): Promise<string> => {
    Object.assign(process.env, vars)
    const error = await testContextE2e().catch((reason: unknown) => reason)
    expect(error).toBeInstanceOf(Error)
    return (error as Error).message
  }

  it('requires SMS_HTTP_URL when the driver is http', async () => {
    expect(await bootError({ SMS_DRIVER: 'http' })).toContain('SMS_HTTP_URL')
  })

  it('rejects an unknown driver', async () => {
    expect(await bootError({ SMS_DRIVER: 'carrier-pigeon' })).toContain('SMS_DRIVER')
  })

  it('rejects headers that are not a JSON object of strings', async () => {
    const message = await bootError({
      SMS_DRIVER: 'http',
      SMS_HTTP_URL: 'http://127.0.0.1:9/send?to={to}&text={text}',
      SMS_HTTP_HEADERS: '["not","an","object"]',
    })
    expect(message).toContain('SMS_HTTP_HEADERS')
  })

  it('rejects a gateway template that never carries the number and the text', async () => {
    const message = await bootError({
      SMS_DRIVER: 'http',
      SMS_HTTP_URL: 'http://127.0.0.1:9/send',
      SMS_HTTP_BODY: '{"hello":"world"}',
    })
    expect(message).toContain('{to} and {text}')
  })

  it('refuses a template that needs a key nobody provided, without printing any value', async () => {
    const message = await bootError({
      SMS_DRIVER: 'http',
      SMS_HTTP_URL: 'http://127.0.0.1:9/send',
      SMS_HTTP_BODY: '{"to":"{to}","text":"{text}"}',
      SMS_HTTP_HEADERS: '{"Authorization":"Bearer {apiKey}"}',
    })
    expect(message).toContain('SMS_API_KEY')
  })

  it('refuses the memory driver in production', async () => {
    expect(await bootError({ NODE_ENV: 'production', SMS_DRIVER: 'memory' })).toContain(
      'SMS_DRIVER must be http in production',
    )
  })

  it('boots with a complete gateway configuration', async () => {
    Object.assign(process.env, {
      SMS_DRIVER: 'http',
      SMS_HTTP_METHOD: 'GET',
      SMS_HTTP_URL: 'http://127.0.0.1:9/send?to={to}&text={text}',
    })
    const ctx = await testContextE2e()
    await ctx.app.close()
  })
})
