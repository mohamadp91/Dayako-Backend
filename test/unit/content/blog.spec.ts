import { describe, expect, it } from '@jest/globals'

import {
  excerptOf,
  InvalidPostError,
  Post,
  PostCategory,
  readingMinutes,
} from '@api/content/domain'

const NOW = new Date('2026-06-01T12:00:00Z')
const LATER = new Date('2026-06-02T12:00:00Z')
const base = { slug: 'brake-pads', title: 'لنت ترمز', body: 'متن مقاله', authorId: 'u1' }

describe('Blog: excerpts and reading time', () => {
  it('uses the supplied excerpt or a 160 character text excerpt', () => {
    expect(excerptOf({ excerpt: 'خلاصه', body: 'متن' })).toBe('خلاصه')
    expect(excerptOf({ excerpt: null, body: 'متن  کوتاه\nدو خط' })).toBe('متن کوتاه دو خط')
    const excerpt = excerptOf({ excerpt: null, body: 'الف'.repeat(500) })
    expect(excerpt.endsWith('…')).toBe(true)
    expect(excerpt.length).toBeLessThanOrEqual(161)
  })

  it('counts about 200 words per minute, with a one minute minimum', () => {
    expect(readingMinutes('')).toBe(1)
    expect(readingMinutes(Array.from({ length: 200 }, () => 'کلمه').join(' '))).toBe(1)
    expect(readingMinutes(Array.from({ length: 201 }, () => 'کلمه').join(' '))).toBe(2)
  })
})

describe('Blog: posts', () => {
  it('starts as a draft and keeps the first publish date', () => {
    const post = Post.create(base, NOW)
    expect(post.toProps()).toMatchObject({ status: 'draft', publishedAt: null, excerpt: null })
    post.publish(NOW)
    post.unpublish(LATER)
    post.publish(new Date('2026-06-05T00:00:00Z'))
    expect(post.toProps()).toMatchObject({ status: 'published', publishedAt: NOW })
  })

  it('rejects empty title or body and leaves failed edits unchanged', () => {
    expect(() => Post.create({ ...base, title: '  ' }, NOW)).toThrow(InvalidPostError)
    const post = Post.create(base, NOW)
    expect(() => post.update({ title: '' }, LATER)).toThrow(InvalidPostError)
    expect(post.toProps().title).toBe(base.title)
    post.update({ title: 'عنوان تازه' }, LATER)
    expect(post.toProps()).toMatchObject({ slug: base.slug, title: 'عنوان تازه' })
  })
})

describe('Blog: categories', () => {
  it('defaults active and keeps its slug through edits', () => {
    const category = PostCategory.create({ slug: 'guides', name: 'راهنما' }, NOW)
    expect(category.toProps()).toMatchObject({ position: 0, isActive: true })
    category.update({ name: 'راهنماها', isActive: false }, LATER)
    expect(category.toProps()).toMatchObject({ slug: 'guides', name: 'راهنماها', isActive: false })
  })
})
