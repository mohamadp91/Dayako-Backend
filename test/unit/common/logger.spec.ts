import { Writable } from 'node:stream'
import { describe, expect, it } from '@jest/globals'
import pino from 'pino'

import { buildPinoOptions, PINO_REDACT } from '@common/logger'

function capture() {
  const lines: string[] = []
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      lines.push(String(chunk))
      callback()
    },
  })
  return { lines, stream }
}

describe('Logger: redaction and options (unit)', () => {
  it('censors credentials in every environment', () => {
    const { lines, stream } = capture()
    const log = pino({ redact: PINO_REDACT }, stream)
    log.info(
      {
        req: { headers: { authorization: 'Bearer abc', cookie: 'sid=1' } },
        res: { headers: { 'set-cookie': ['a=b'] } },
        user: {
          password: 'p',
          token: 't',
          refreshToken: 'r',
          secret: 's',
          otp: '123456',
          keyHash: 'h',
        },
      },
      'sample',
    )
    const entry = JSON.parse(lines[0] ?? '{}')
    expect(entry.req.headers).toEqual({ authorization: '[redacted]', cookie: '[redacted]' })
    expect(entry.res.headers['set-cookie']).toBe('[redacted]')
    expect(Object.values(entry.user)).toEqual(Array(6).fill('[redacted]'))
  })

  it('uses the configured level and omits pretty transport outside development', () => {
    const options = buildPinoOptions({ level: 'warn', appName: 'dayako-api', pretty: false })
    expect(options.level).toBe('warn')
    expect(options.transport).toBeUndefined()
  })
})
