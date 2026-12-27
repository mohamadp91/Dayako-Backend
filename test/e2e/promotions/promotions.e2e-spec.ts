import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import { type IRunDiscountSchedule, RUN_DISCOUNT_SCHEDULE } from '@api/promotions/application'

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

const HOUR = 60 * 60 * 1000
const at = (ms: number): string => new Date(Date.now() + ms).toISOString()

describe('Promotions (e2e)', () => {
  let ctx: TestContext
  let admin: TestSession
  let editor: TestSession
  let schedule: IRunDiscountSchedule

  const post = async (api: TestSession['api'], url: string, body?: object) => {
    const res = await api.post(url, body)
    expect([200, 201]).toContain(res.statusCode)
    return res.json().data
  }

  const product = async (price = 100_000) => {
    const category = await post(editor.api, '/admin/catalog/categories', {
      slug: `c-${uid()}`,
      name: 'دسته',
    })
    const created = await post(editor.api, '/admin/catalog/products', {
      slug: `p-${uid()}`,
      sku: `SKU-${uid()}`,
      name: 'لنت ترمز',
      categoryId: category.id,
      price,
      stock: 20,
    })
    await editor.api.post(`/admin/catalog/products/${created.id}/publish`)
    return created as { id: string; slug: string }
  }

  const coupon = async (extra: Record<string, unknown> = {}) => {
    const res = await admin.api.post('/admin/promotions/coupons', {
      code: `T${uid().replace(/[^a-zA-Z0-9]/g, '')}`,
      type: 'percent',
      value: 10,
      ...extra,
    })
    expect(res.statusCode).toBe(201)
    return res.json().data as { id: string; code: string }
  }

  const shopper = async (item: { id: string }, quantity = 2) => {
    const session = await createUserSession(ctx)
    const address = await post(session.api, '/me/addresses', ADDRESS)
    await session.api.post('/cart/items', { productId: item.id, quantity })
    return { session, addressId: address.id as string }
  }

  const place = (
    who: { session: TestSession; addressId: string },
    body: Record<string, unknown> = {},
    key = `key-${uid()}`,
  ) =>
    who.session.api.post(
      '/orders',
      { addressId: who.addressId, paymentMethod: 'online', ...body },
      { 'idempotency-key': key },
    )

  beforeAll(async () => {
    ctx = await testContextE2e()
    schedule = ctx.app.get<IRunDiscountSchedule>(RUN_DISCOUNT_SCHEDULE, { strict: false })
    admin = await createUserSession(ctx, 'admin')
    editor = await createUserSession(ctx, 'editor')
  })

  afterAll(async () => {
    await ctx.app.close()
  })

  it('restricts coupon and discount management to admins', async () => {
    for (const url of ['/admin/promotions/coupons', '/admin/promotions/discounts']) {
      expectError(await anonymousApi(ctx).get(url), 401, 'SESSION_UNAUTHORIZED')
      const customerSession = await createUserSession(ctx)
      expectError(await customerSession.api.get(url), 403, 'FORBIDDEN')
      expectError(await editor.api.get(url), 403, 'FORBIDDEN')
      expect((await admin.api.get(url)).statusCode).toBe(200)
    }
  })

  it('previews and redeems a coupon, then releases it after cancellation', async () => {
    const made = await coupon({ usageLimit: 1 })
    const item = await product()
    const who = await shopper(item)
    const preview = await who.session.api.post('/cart/coupon/preview', { code: made.code })
    expectOk(preview, 200, 'ORDERS_COUPON_PREVIEW_SUCCESS')
    expect(preview.json().data).toEqual({
      code: made.code,
      discount: 20_000,
      itemsTotal: 200_000,
      itemsTotalAfterDiscount: 180_000,
    })

    const placed = await place(who, { couponCode: made.code })
    expectOk(placed, 201, 'ORDERS_ORDER_PLACE_SUCCESS')
    expect(placed.json().data).toMatchObject({
      couponCode: made.code,
      itemsTotal: 200_000,
      discountTotal: 20_000,
      total: 230_000,
    })
    expect(
      (await admin.api.get(`/admin/promotions/coupons/${made.id}`)).json().data.usedCount,
    ).toBe(1)

    await who.session.api.post(`/orders/${placed.json().data.id}/cancel`)
    expect(
      (await admin.api.get(`/admin/promotions/coupons/${made.id}`)).json().data.usedCount,
    ).toBe(0)
    expectValidationError(
      await admin.api.post('/admin/promotions/coupons', { code: 'x', type: 'percent', value: 10 }),
    )
    expectError(
      await admin.api.get(`/admin/promotions/coupons/${randomId()}`),
      404,
      'PROMOTIONS_COUPON_NOT_FOUND',
    )
  })

  it('applies timed discounts to catalog prices and restores them at the end', async () => {
    const item = await product()
    const created = await admin.api.post('/admin/promotions/discounts', {
      title: 'شب یلدا',
      percent: 20,
      productIds: [item.id],
      startsAt: at(-60_000),
      endsAt: at(HOUR),
    })
    expect(created.statusCode).toBe(201)

    await schedule.execute(new Date())
    const during = (await anonymousApi(ctx).get(`/products/${item.slug}`)).json().data
    expect(during).toMatchObject({ price: 80_000, compareAtPrice: 100_000 })
    const active = await anonymousApi(ctx).get('/promotions/discounts/active')
    expect(active.json().data.items.map((entry: { id: string }) => entry.id)).toContain(
      created.json().data.id,
    )

    await schedule.execute(new Date(Date.now() + 2 * HOUR))
    const after = (await anonymousApi(ctx).get(`/products/${item.slug}`)).json().data
    expect(after).toMatchObject({ price: 100_000, compareAtPrice: null })
  })
})
