import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import { FILE_STORAGE } from '@common/di'
import type { MemoryFileStorage } from '@common/storage'

import {
  anonymousApi,
  createUserSession,
  expectError,
  expectOk,
  expectValidationError,
  randomId,
  type TestSession,
  uid,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

const ADDRESS = {
  title: 'خانه',
  recipientName: 'علی رضایی',
  recipientMobile: '09121234567',
  province: 'تهران',
  city: 'تهران',
  addressLine: 'خیابان آزادی، پلاک ۱۰',
  postalCode: '1234567890',
}
const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])
const TEXT = Uint8Array.from([0x68, 0x65, 0x6c, 0x6c, 0x6f])

describe('Reviews (e2e)', () => {
  let ctx: TestContext
  let admin: TestSession
  let editor: TestSession
  let support: TestSession
  let warehouse: TestSession
  let storage: MemoryFileStorage
  const post = async (api: TestSession['api'], url: string, body?: object) => {
    const res = await api.post(url, body)
    expect([200, 201]).toContain(res.statusCode)
    return res.json().data
  }
  const product = async () => {
    const category = await post(editor.api, '/admin/catalog/categories', {
      slug: `c-${uid()}`,
      name: 'دسته',
    })
    const item = await post(editor.api, '/admin/catalog/products', {
      slug: `p-${uid()}`,
      sku: `SKU-${uid()}`,
      name: 'لنت ترمز',
      categoryId: category.id,
      price: 100_000,
      stock: 50,
    })
    await editor.api.post(`/admin/catalog/products/${item.id}/publish`)
    return item as { id: string; slug: string }
  }
  const buyer = async (item: { id: string }, deliver = true) => {
    const session = await createUserSession(ctx)
    await session.api.patch('/me', { firstName: 'علی', lastName: 'رضایی' })
    const address = await post(session.api, '/me/addresses', ADDRESS)
    await session.api.post('/cart/items', { productId: item.id })
    const placed = await session.api.post(
      '/orders',
      { addressId: address.id, paymentMethod: 'cod' },
      { 'idempotency-key': `key-${uid()}` },
    )
    expect(placed.statusCode).toBe(201)
    const order = placed.json().data
    if (deliver) {
      const courier = await post(admin.api, '/admin/shipping/couriers', { name: `پست-${uid()}` })
      await post(warehouse.api, `/admin/orders/${order.id}/ship`, {
        courierId: courier.id,
        trackingCode: `TRK-${uid()}`,
      })
      await post(warehouse.api, `/admin/orders/${order.id}/deliver`)
    }
    return { session, orderItemId: order.items[0].id as string }
  }
  const photo = async (session: TestSession, bytes = JPEG) => {
    const signed = (
      await session.api.post('/me/reviews/photos/presign', {
        contentType: 'image/jpeg',
        sizeBytes: bytes.length,
      })
    ).json().data
    storage.put(signed.key, bytes)
    return signed.key as string
  }
  const publicReviews = async (slug: string, query = '') =>
    (await anonymousApi(ctx).get(`/products/${slug}/reviews${query}`)).json().data
  beforeAll(async () => {
    ctx = await testContextE2e()
    storage = ctx.app.get<MemoryFileStorage>(FILE_STORAGE)
    admin = await createUserSession(ctx, 'admin')
    editor = await createUserSession(ctx, 'editor')
    support = await createUserSession(ctx, 'support')
    warehouse = await createUserSession(ctx, 'warehouse')
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  it('requires a delivered order line and allows one review per line', async () => {
    const item = await product()
    const waiting = await buyer(item, false)
    expectError(
      await waiting.session.api.post('/me/reviews', {
        orderItemId: waiting.orderItemId,
        rating: 5,
      }),
      404,
      'REVIEWS_ITEM_NOT_FOUND',
    )
    const delivered = await buyer(item)
    const stranger = await createUserSession(ctx)
    expectError(
      await stranger.api.post('/me/reviews', { orderItemId: delivered.orderItemId, rating: 5 }),
      404,
      'REVIEWS_ITEM_NOT_FOUND',
    )
    expectOk(
      await delivered.session.api.post('/me/reviews', {
        orderItemId: delivered.orderItemId,
        rating: 5,
      }),
      201,
      'REVIEWS_SUBMIT_SUCCESS',
    )
    expectError(
      await delivered.session.api.post('/me/reviews', {
        orderItemId: delivered.orderItemId,
        rating: 4,
      }),
      409,
      'REVIEWS_ALREADY_REVIEWED',
    )
  })

  it('auto-publishes eligible reviews, while other reviews wait for moderation', async () => {
    const item = await product()
    const first = await buyer(item)
    const made = await first.session.api.post('/me/reviews', {
      orderItemId: first.orderItemId,
      rating: 5,
      body: 'عالی بود',
    })
    expectOk(made, 201, 'REVIEWS_SUBMIT_SUCCESS')
    expect(made.json().data.status).toBe('published')
    expect((await publicReviews(item.slug)).items[0].authorName).toBe('علی ر.')
    const second = await buyer(item)
    const pending = (
      await second.session.api.post('/me/reviews', { orderItemId: second.orderItemId, rating: 3 })
    ).json().data
    expect(pending.status).toBe('pending')
    expect((await publicReviews(item.slug)).summary.count).toBe(1)
    const approved = await support.api.post(`/admin/reviews/${pending.id}/approve`)
    expectOk(approved, 200, 'REVIEWS_APPROVE_SUCCESS')
    expect((await publicReviews(item.slug)).summary.count).toBe(2)
  })

  it('validates uploaded image signatures and cleans up invalid files', async () => {
    const item = await product()
    const { session, orderItemId } = await buyer(item)
    const key = await photo(session, TEXT)
    expectError(
      await session.api.post('/me/reviews', { orderItemId, rating: 5, photoKeys: [key] }),
      400,
      'REVIEWS_INVALID_PHOTO',
    )
    expect(storage.has(key)).toBe(false)
    const valid = await photo(session)
    const review = await session.api.post('/me/reviews', {
      orderItemId,
      rating: 5,
      photoKeys: [valid],
    })
    expect(review.statusCode).toBe(201)
    expect(review.json().data.status).toBe('pending')
    expectValidationError(
      await session.api.post('/me/reviews/photos/presign', {
        contentType: 'text/html',
        sizeBytes: 5,
      }),
    )
  })

  it('supports votes, reports, replies, and staff moderation while protecting private fields', async () => {
    const item = await product()
    const { session, orderItemId } = await buyer(item)
    const made = (await session.api.post('/me/reviews', { orderItemId, rating: 5 })).json().data
    const fan = await createUserSession(ctx)
    expectError(await session.api.post(`/reviews/${made.id}/helpful`), 409, 'REVIEWS_OWN_REVIEW')
    await fan.api.post(`/reviews/${made.id}/helpful`)
    await fan.api.post(`/reviews/${made.id}/helpful`)
    expect((await publicReviews(item.slug)).items[0].helpfulCount).toBe(1)
    await fan.api.post(`/reviews/${made.id}/report`, { reason: 'تبلیغات' })
    const reported = (await support.api.get('/admin/reviews?reported=true')).json().data.items[0]
    expect(reported).toMatchObject({ id: made.id, reportCount: 1 })
    const replied = await support.api.post(`/admin/reviews/${made.id}/reply`, {
      body: 'ممنون از نظر شما',
    })
    expectOk(replied, 200, 'REVIEWS_REPLY_SUCCESS')
    expect((await publicReviews(item.slug)).items[0].reply.body).toBe('ممنون از نظر شما')
    await support.api.post(`/admin/reviews/${made.id}/dismiss-reports`)
    expect(JSON.stringify(await publicReviews(item.slug))).not.toContain('reportCount')
    expectError(await support.api.delete(`/admin/reviews/${randomId()}`), 403, 'FORBIDDEN')
  })
})
