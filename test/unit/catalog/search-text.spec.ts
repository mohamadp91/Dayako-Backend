import { describe, expect, it } from '@jest/globals'

import {
  buildSearchText,
  nameMatchesTokens,
  normalizeSearchText,
  tokenizeSearch,
} from '@api/catalog/domain'

describe('Catalog: search text', () => {
  it('normalizes Arabic/Persian letters and Arabic-script digits', () => {
    expect(normalizeSearchText('ي ك آ ١٢۳')).toBe('ی ک ا 123')
  })

  it('ignores vowel marks, punctuation, and half-spaces', () => {
    expect(normalizeSearchText('کاسه‌نمد')).toBe('کاسهنمد')
    expect(normalizeSearchText('مُهر، روغن')).toBe('مهر روغن')
  })

  it('deduplicates and caps query tokens', () => {
    expect(tokenizeSearch('ترمز ترمز چرخ روغن فیلتر بنزین')).toEqual([
      'ترمز',
      'چرخ',
      'روغن',
      'فیلتر',
      'بنزین',
    ])
    expect(tokenizeSearch('a b c d e f g')).toHaveLength(6)
  })

  it('matches every token in a normalized name', () => {
    expect(nameMatchesTokens('فیلتر روغن', ['روغن', 'فیلتر'])).toBe(true)
    expect(nameMatchesTokens('فیلتر روغن', ['روغن', 'ترمز'])).toBe(false)
    expect(nameMatchesTokens('فیلتر روغن', [])).toBe(false)
  })

  it('indexes product fields and separator-free part numbers', () => {
    expect(
      buildSearchText({
        name: 'لنت ترمز',
        sku: 'BP-1',
        partNumber: 'DK-10482',
        specs: [{ value: 'جلو' }],
      }),
    ).toContain('dk10482')
    expect(
      buildSearchText({ name: 'لنت', sku: 'BP-1', partNumber: null, specs: [{ value: 'جلو' }] }),
    ).toContain('جلو')
  })
})
