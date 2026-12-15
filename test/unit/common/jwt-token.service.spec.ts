import { describe, expect, it } from '@jest/globals'
import jwt from 'jsonwebtoken'

import type { ConfigProvider } from '@common/configuration'
import { InvalidTokenError, JwtTokenService } from '@common/security'

const CURRENT = 'c'.repeat(40)
const PREVIOUS = 'p'.repeat(40)

const config = (values: Record<string, string>): ConfigProvider => ({
  get(key) {
    const value = values[key]
    if (value === undefined) throw new Error(`Missing ${key}`)
    return value
  },
  getOptional: (key) => values[key],
})

const service = (values: Record<string, string> = { ACCESS_TOKEN_SECRET_CURRENT: CURRENT }) =>
  new JwtTokenService(config(values))
const claims = { sub: 'user-1', sid: 'session-1' }
const own = { subject: 'u', issuer: 'dayako-api', audience: 'dayako-web' }

describe('JwtTokenService (unit)', () => {
  it('signs and verifies an access token', () => {
    const tokens = service()
    expect(tokens.verifyAccess(tokens.signAccess(claims, 60))).toEqual(claims)
  })

  it.each([
    ['an expired token', () => service().signAccess(claims, -10)],
    [
      'a token signed with another secret',
      () => jwt.sign({ sid: 's', typ: 'access' }, 'x'.repeat(40), own),
    ],
    [
      'a token for another audience',
      () => jwt.sign({ sid: 's', typ: 'access' }, CURRENT, { ...own, audience: 'other' }),
    ],
    ['a token of another type', () => jwt.sign({ sid: 's', typ: 'refresh' }, CURRENT, own)],
    [
      'an unsigned token',
      () => jwt.sign({ sid: 's', typ: 'access' }, '', { ...own, algorithm: 'none' }),
    ],
    ['garbage', () => 'not.a.token'],
  ])('rejects %s with one generic error', (_label, make) => {
    expect(() => service().verifyAccess(make())).toThrow(InvalidTokenError)
  })

  it('keeps accepting tokens signed with the previous secret during a rotation', () => {
    const old = service({ ACCESS_TOKEN_SECRET_CURRENT: PREVIOUS })
    const token = old.signAccess(claims, 60)
    const rotated = service({
      ACCESS_TOKEN_SECRET_CURRENT: CURRENT,
      ACCESS_TOKEN_SECRET_PREVIOUS: PREVIOUS,
    })
    expect(rotated.verifyAccess(token)).toEqual(claims)
    expect(() => service().verifyAccess(token)).toThrow(InvalidTokenError) // after the rotation window
  })

  it('refuses to start with a missing or short secret', () => {
    expect(() => service({})).toThrow('ACCESS_TOKEN_SECRET_CURRENT')
    expect(() => service({ ACCESS_TOKEN_SECRET_CURRENT: 'short' })).toThrow('at least 32')
  })
})
