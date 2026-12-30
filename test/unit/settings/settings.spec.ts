import { describe, expect, it } from '@jest/globals'

import {
  definitionOf,
  normalizeSetting,
  parseEnvSetting,
  resolveSetting,
  SETTING_DEFINITIONS,
} from '@api/settings/domain'

const get = (key: string) => {
  const definition = definitionOf(key)
  if (!definition) throw new Error(`no setting ${key}`)
  return definition
}

describe('Settings: values', () => {
  it('has each key once and never exposes commission publicly', () => {
    const keys = SETTING_DEFINITIONS.map((definition) => definition.key)
    expect(new Set(keys).size).toBe(keys.length)
    expect(get('commission.percent').public).toBe(false)
  })

  it('accepts each built-in default', () => {
    for (const definition of SETTING_DEFINITIONS) {
      expect(normalizeSetting(definition, definition.default)).toBe(definition.default)
    }
  })

  it('checks decimal precision, ranges, and types', () => {
    const commission = get('commission.percent')
    expect(normalizeSetting(commission, 7.5)).toBe(7.5)
    expect(normalizeSetting(commission, 12.345)).toBeNull()
    expect(normalizeSetting(commission, 101)).toBeNull()
    expect(normalizeSetting(get('orders.codEnabled'), false)).toBe(false)
    expect(normalizeSetting(get('orders.codEnabled'), 1)).toBeNull()
  })

  it('reads supported environment values and falls back on invalid ones', () => {
    expect(parseEnvSetting(get('reviews.autoPublish'), 'false')).toBe(false)
    expect(parseEnvSetting(get('commission.percent'), '7.5')).toBe(7.5)
    expect(parseEnvSetting(get('commission.percent'), 'invalid')).toBeNull()
  })

  it('resolves admin overrides before environment and defaults', () => {
    const commission = get('commission.percent')
    expect(resolveSetting(commission, 12, '8')).toEqual({ value: 12, source: 'override' })
    expect(resolveSetting(commission, undefined, '8')).toEqual({ value: 8, source: 'env' })
    expect(resolveSetting(commission, undefined, undefined)).toEqual({
      value: 10,
      source: 'default',
    })
  })
})
