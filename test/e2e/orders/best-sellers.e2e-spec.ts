import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import { type IRefreshBestSellers, REFRESH_BEST_SELLERS } from '@api/orders/application'

import { anonymousApi, createUserSession, type TestSession, uid } from '../../util/test.util'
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
const DAY = 24 * 60 * 60 * 1000
describe('Orders: automatic best-seller label (e2e)', () => {
  let ctx: TestContext
  let editor: TestSession
  let refresh: IRefreshBestSellers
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
    const created = await post(editor.api, '/admin/catalog/products', {
      slug: `p-${uid()}`,
      sku: `SKU-${uid()}`,
      name: 'لنت ترمز',
      categoryId: category.id,
      price: 100_000,
      stock: 100,
    })
    await editor.api.post(`/admin/catalog/products/${created.id}/publish`)
    return created as { id: string; slug: string }
  }
  const sell = async (item: { id: string }, quantity: number) => {
    const session = await createUserSession(ctx)
    const address = await post(session.api, '/me/addresses', ADDRESS)
    await session.api.post('/cart/items', { productId: item.id, quantity })
    const placed = await session.api.post(
      '/orders',
      { addressId: address.id, paymentMethod: 'cod' },
      { 'idempotency-key': `key-${uid()}` },
    )
    expect(placed.statusCode).toBe(201)
    return { session, order: placed.json().data }
  }
  const labels = async (slug: string): Promise<string[]> =>
    (await anonymousApi(ctx).get(`/products/${slug}`)).json().data.labels
  beforeAll(async () => {
    ctx = await testContextE2e()
    refresh = ctx.app.get<IRefreshBestSellers>(REFRESH_BEST_SELLERS, { strict: false })
    editor = await createUserSession(ctx, 'editor')
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  it('labels products meeting the unit threshold and includes them in the label filter', async () => {
    const item = await product()
    await sell(item, 3)
    await sell(item, 3)
    const result = await refresh.execute(new Date())
    expect(result.products).toBeGreaterThanOrEqual(1)
    expect(await labels(item.slug)).toContain('best_seller')
    const listed = await anonymousApi(ctx).get('/products?label=best_seller&pageSize=100')
    expect(listed.json().data.items.map((p: { slug: string }) => p.slug)).toContain(item.slug)
  })
  it('removes the automatic label when sales age out', async () => {
    const item = await product()
    await sell(item, 6)
    await refresh.execute(new Date())
    expect(await labels(item.slug)).toContain('best_seller')
    await refresh.execute(new Date(Date.now() + 31 * DAY))
    expect(await labels(item.slug)).not.toContain('best_seller')
  })
  it('preserves a manually set best-seller label', async () => {
    const item = await product()
    await editor.api.patch(`/admin/catalog/products/${item.id}`, { labels: ['best_seller'] })
    await refresh.execute(new Date(Date.now() + 31 * DAY))
    expect(await labels(item.slug)).toContain('best_seller')
  })
})
