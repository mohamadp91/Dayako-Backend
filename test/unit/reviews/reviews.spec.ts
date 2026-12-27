import { describe, expect, it } from '@jest/globals'

import {
  InvalidReviewError,
  InvalidReviewTransitionError,
  maskName,
  Review,
  shouldAutoPublish,
  summarizeRatings,
} from '@api/reviews/domain'

const NOW = new Date('2026-06-01T12:00:00Z')
const LATER = new Date('2026-06-02T12:00:00Z')
const base = {
  productId: 'p1',
  orderItemId: 'i1',
  orderId: 'o1',
  userId: 'u1',
  productName: 'لنت',
  authorName: 'علی ر.',
  autoPublish: true,
}

describe('Reviews: rules', () => {
  it.each([
    [5, 0, true, true],
    [4, 0, true, true],
    [3, 0, true, false],
    [5, 1, true, false],
    [5, 0, false, false],
  ])(
    'rating %i with %i photos, auto-publish %s: published at once = %s',
    (rating, photos, auto, expected) => {
      expect(shouldAutoPublish(rating, photos, auto)).toBe(expected)
    },
  )
  it.each([
    ['علی', 'رضایی', 'علی ر.'],
    ['  علی ', ' رضایی ', 'علی ر.'],
    ['علی', null, 'علی'],
    [null, 'رضایی', 'ر.'],
    [null, null, null],
    ['', '', null],
  ])('shows %s %s as %s', (first, last, expected) => expect(maskName(first, last)).toBe(expected))
  it('adds up the stars', () => {
    expect(summarizeRatings([])).toEqual({
      average: 0,
      count: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    })
    expect(
      summarizeRatings([
        { rating: 5, n: 2 },
        { rating: 4, n: 1 },
        { rating: 1, n: 1 },
      ]),
    ).toEqual({
      average: 3.8,
      count: 4,
      distribution: { 1: 1, 2: 0, 3: 0, 4: 1, 5: 2 },
    })
  })
})

describe('Reviews: Review', () => {
  it('auto-publishes only eligible reviews', () => {
    expect(Review.create({ ...base, rating: 5 }, NOW).toProps()).toMatchObject({
      status: 'published',
      publishedAt: NOW,
    })
    expect(Review.create({ ...base, rating: 3 }, NOW).toProps()).toMatchObject({
      status: 'pending',
      publishedAt: null,
    })
    expect(Review.create({ ...base, rating: 5, photoKeys: ['a.jpg'] }, NOW).status).toBe('pending')
    expect(Review.create({ ...base, rating: 5, autoPublish: false }, NOW).status).toBe('pending')
  })
  it.each([
    ['a rating of zero', { rating: 0 }],
    ['a rating of six', { rating: 6 }],
    ['a fractional rating', { rating: 4.5 }],
    ['four photos', { rating: 5, photoKeys: ['a', 'b', 'c', 'd'] }],
    ['the same photo twice', { rating: 5, photoKeys: ['a', 'a'] }],
  ])('refuses %s', (_label, extra) =>
    expect(() => Review.create({ ...base, ...extra }, NOW)).toThrow(InvalidReviewError),
  )
  it('rejudges edits and preserves the initial publication date', () => {
    const review = Review.create({ ...base, rating: 5 }, NOW)
    review.update({ body: 'متن تازه' }, true, LATER)
    expect(review.toProps()).toMatchObject({ status: 'published', publishedAt: NOW })
    review.update({ rating: 2 }, true, LATER)
    expect(review.toProps()).toMatchObject({ status: 'pending', rating: 2 })
    review.update({ rating: 5 }, true, new Date('2026-06-03T00:00:00Z'))
    expect(review.toProps()).toMatchObject({ status: 'published', publishedAt: NOW })
  })
  it('clears moderation on author edit and leaves invalid edits unchanged', () => {
    const review = Review.create({ ...base, rating: 3 }, NOW)
    review.reject('admin-1', 'نامربوط', NOW)
    review.update({ body: 'اصلاح شد' }, true, LATER)
    expect(review.toProps()).toMatchObject({
      status: 'pending',
      moderationNote: null,
      moderatedBy: null,
    })
    expect(() => review.update({ rating: 9 }, true, LATER)).toThrow(InvalidReviewError)
    expect(review.toProps().rating).toBe(3)
  })
  it('moderates and replies only in valid states', () => {
    const review = Review.create({ ...base, rating: 3 }, NOW)
    review.approve('admin-1', LATER)
    expect(review.toProps()).toMatchObject({
      status: 'published',
      publishedAt: LATER,
      moderatedBy: 'admin-1',
    })
    expect(() => review.approve('admin-1', LATER)).toThrow(InvalidReviewTransitionError)
    review.reply('ممنون', 'admin-1', LATER)
    review.removeReply(LATER)
    expect(review.toProps()).toMatchObject({ replyBody: null, repliedAt: null })
    review.reject('admin-1', 'تبلیغ', LATER)
    expect(review.status).toBe('rejected')
    expect(() => review.reject('admin-1', 'again', LATER)).toThrow(InvalidReviewTransitionError)
  })
})
