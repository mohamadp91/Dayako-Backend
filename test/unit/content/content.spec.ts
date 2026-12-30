import { describe, expect, it } from '@jest/globals'

import {
  ContactMessage,
  ContentBlock,
  ContentPage,
  InvalidBlockError,
  InvalidPageError,
  isLive,
  isSafeLink,
} from '@api/content/domain'

const NOW = new Date('2026-06-01T12:00:00Z')
const HOUR = 60 * 60 * 1000

describe('Content rules', () => {
  it('accepts same-site and secure links only', () => {
    expect(isSafeLink('/products?sort=newest')).toBe(true)
    expect(isSafeLink('https://dayako.ir/promo')).toBe(true)
    for (const value of [
      '//evil.example',
      'javascript:alert(1)',
      'http://example.com',
      '/with space',
    ]) {
      expect(isSafeLink(value)).toBe(false)
    }
  })

  it('validates block kinds and live periods', () => {
    expect(() => ContentBlock.create({ kind: 'hero' }, NOW)).toThrow(InvalidBlockError)
    expect(
      ContentBlock.create({ kind: 'hero', imageKey: 'content/a.jpg' }, NOW).toProps().isActive,
    ).toBe(true)
    expect(() => ContentBlock.create({ kind: 'announcement', body: 'x'.repeat(201) }, NOW)).toThrow(
      InvalidBlockError,
    )
    expect(
      ContentBlock.create({ kind: 'faq', title: 'چطور؟', body: 'از سبد خرید' }, NOW).toProps().kind,
    ).toBe('faq')
    expect(
      isLive({ isActive: true, startsAt: new Date(NOW.getTime() + HOUR), endsAt: null }, NOW),
    ).toBe(false)
  })

  it('validates static pages and keeps slugs fixed', () => {
    expect(() => ContentPage.create({ slug: 'about', title: '', body: 'متن' }, NOW)).toThrow(
      InvalidPageError,
    )
    const page = ContentPage.create({ slug: 'about', title: 'درباره', body: 'متن' }, NOW)
    page.update({ title: 'درباره ما', isPublished: true }, NOW)
    expect(page.toProps()).toMatchObject({ slug: 'about', isPublished: true })
  })

  it('tracks contact handling and the returns topic', () => {
    const message = ContactMessage.create(
      {
        name: 'سارا',
        mobile: '09121234567',
        topic: 'return',
        orderCode: 'DK-24081',
        message: 'درخواست مرجوعی',
      },
      NOW,
    )
    message.handle(
      { status: 'in_progress', adminNote: 'پیگیری شد' },
      'staff-id',
      new Date(NOW.getTime() + HOUR),
    )
    expect(message.toProps()).toMatchObject({
      topic: 'return',
      orderCode: 'DK-24081',
      status: 'in_progress',
      handledBy: 'staff-id',
    })
  })
})
