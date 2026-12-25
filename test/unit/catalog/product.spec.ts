import { describe, expect, it } from '@jest/globals'

import { cursorKeyOf, decodeCursor, encodeCursor } from '@api/catalog/application'
import {
  computeLabels,
  InvalidCursorError,
  InvalidPriceError,
  InvalidYearRangeError,
  NEWEST_DAYS,
  Product,
} from '@api/catalog/domain'

const DAY = 24 * 60 * 60 * 1000
const base = {
  slug: 'brake-pad',
  sku: 'BP-1',
  name: 'لنت',
  categoryId: '7d7b8f64-3f5c-4a53-9a0c-6f0f3c1d2e10',
  price: 1000,
}

describe('Catalog: Product', () => {
  it.each([
    ['a price of zero', { price: 0 }],
    ['a fractional price', { price: 10.5 }],
    ['an old price equal to the price', { compareAtPrice: 1000 }],
    ['an old price below the price', { compareAtPrice: 900 }],
    ['a price above the limit', { price: 3_000_000_000 }],
  ])('rejects %s', (_label, extra) => {
    expect(() => Product.create({ ...base, ...extra })).toThrow(InvalidPriceError)
  })

  it('rejects a fitment that ends before it starts', () => {
    const fitments = [{ vehicleModelId: base.categoryId, yearFrom: 1390, yearTo: 1380 }]
    expect(() => Product.create({ ...base, fitments })).toThrow(InvalidYearRangeError)
  })

  it('checks a partial price update against the stored old price', () => {
    const product = Product.create({ ...base, compareAtPrice: 1500 })
    expect(() => product.update({ price: 1500 }, new Date())).toThrow(InvalidPriceError)
    expect(product.toProps().price).toBe(1000)
    product.update({ price: 1200 }, new Date())
    expect(product.toProps().price).toBe(1200)
  })

  it('starts as a draft and keeps its first publication date', () => {
    const product = Product.create(base)
    expect(product.toProps()).toMatchObject({ status: 'draft', publishedAt: null })
    const first = new Date('2026-01-01T00:00:00Z')
    product.publish(first)
    product.hide(new Date('2026-01-02T00:00:00Z'))
    product.publish(new Date('2026-01-03T00:00:00Z'))
    expect(product.toProps()).toMatchObject({ status: 'published', publishedAt: first })
  })

  it('removes duplicate labels', () => {
    expect(Product.create({ ...base, labels: ['popular', 'popular'] }).labels).toEqual(['popular'])
  })
})

describe('Catalog: labels', () => {
  const now = new Date('2026-06-01T00:00:00Z')
  const item = (over: object) => ({
    publishedAt: new Date(now.getTime() - DAY),
    favoriteCount: 0,
    manualLabels: [] as ('popular' | 'best_seller')[],
    ...over,
  })

  it('marks a product newest for 30 days after its first publication', () => {
    const edge = new Date(now.getTime() - NEWEST_DAYS * DAY)
    expect(computeLabels(item({ publishedAt: edge }), now, 10)).toEqual(['newest'])
    expect(computeLabels(item({ publishedAt: new Date(edge.getTime() - 1) }), now, 10)).toEqual([])
    expect(computeLabels(item({ publishedAt: null }), now, 10)).toEqual([])
  })

  it('marks a product popular by hand or by favorites, and the automatic rule can be off', () => {
    expect(computeLabels(item({ favoriteCount: 9 }), now, 10)).toEqual(['newest'])
    expect(computeLabels(item({ favoriteCount: 10 }), now, 10)).toEqual(['newest', 'popular'])
    expect(computeLabels(item({ favoriteCount: 99 }), now, 0)).toEqual(['newest'])
    expect(computeLabels(item({ manualLabels: ['popular'] }), now, 0)).toEqual([
      'newest',
      'popular',
    ])
  })

  it('takes best_seller from the manual label only', () => {
    expect(computeLabels(item({ manualLabels: ['best_seller'] }), now, 10)).toEqual([
      'newest',
      'best_seller',
    ])
  })
})

describe('Catalog: cursor', () => {
  const id = '7d7b8f64-3f5c-4a53-9a0c-6f0f3c1d2e10'
  const make = (body: object) => Buffer.from(JSON.stringify(body)).toString('base64url')

  it('round-trips for each sort', () => {
    const item = {
      id,
      publishedAt: new Date('2026-03-04T05:06:07.000Z'),
      price: 1234,
      favoriteCount: 7,
    }
    for (const sort of ['newest', 'price_asc', 'price_desc', 'popular'] as const) {
      const key = cursorKeyOf(sort, item)
      expect(decodeCursor(sort, encodeCursor(sort, key))).toEqual(key)
    }
  })

  it.each([
    ['text that is not a cursor', 'abc'],
    ['another sort', make({ s: 'price_desc', v: 1, i: id })],
    ['a value of the wrong type', make({ s: 'price_asc', v: 'x', i: id })],
    ['an id that is not a uuid', make({ s: 'price_asc', v: 1, i: "1' or '1'='1" })],
    ['a fractional value', make({ s: 'price_asc', v: 1.5, i: id })],
  ])('rejects %s', (_label, raw) => {
    expect(() => decodeCursor('price_asc', raw)).toThrow(InvalidCursorError)
  })
})
