import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import {
  EXPIRE_UNPAID_ORDERS,
  type IExpireUnpaidOrders,
  type IMarkOrderPaid,
  MARK_ORDER_PAID,
} from '@api/orders/application'

import {
  anonymousApi,
  createUserSession,
  expectError,
  expectOk,
  randomId,
  type TestSession,
  uid,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

describe('Orders and shipping (e2e)', () => {
  let ctx: TestContext
  let editor: TestSession
  let warehouse: TestSession
  let admin: TestSession
  let expire: IExpireUnpaidOrders
  let markPaid: IMarkOrderPaid
  const post = async (
    api: TestSession['api'],
    url: string,
    body?: object,
    headers?: Record<string, string>,
  ) => {
    const res = await api.post(url, body, headers)
    expect([200, 201]).toContain(res.statusCode)
    return res.json().data
  }
  const product = async (stock = 10) => {
    const category = await post(editor.api, '/admin/catalog/categories', {
      slug: `c-${uid()}`,
      name: 'دسته',
    })
    const p = await post(editor.api, '/admin/catalog/products', {
      slug: `p-${uid()}`,
      sku: `SKU-${uid()}`,
      name: 'لنت ترمز',
      categoryId: category.id,
      price: 100_000,
      stock,
    })
    await editor.api.post(`/admin/catalog/products/${p.id}/publish`)
    return p as { id: string }
  }
  const customer = async (city = 'تهران') => {
    const session = await createUserSession(ctx)
    const address = await post(session.api, '/me/addresses', {
      title: 'خانه',
      recipientName: 'علی رضایی',
      recipientMobile: '09121234567',
      province: 'تهران',
      city,
      addressLine: 'خیابان آزادی',
      postalCode: '1234567890',
    })
    return { session, addressId: address.id as string }
  }
  const place = (session: TestSession, key: string, body: object) =>
    session.api.post('/orders', body, { 'idempotency-key': key })
  const stockOf = async (id: string) =>
    (await editor.api.get(`/admin/catalog/products/${id}`)).json().data.stock as number

  beforeAll(async () => {
    ctx = await testContextE2e()
    expire = ctx.app.get<IExpireUnpaidOrders>(EXPIRE_UNPAID_ORDERS, { strict: false })
    markPaid = ctx.app.get<IMarkOrderPaid>(MARK_ORDER_PAID, { strict: false })
    admin = await createUserSession(ctx, 'admin')
    editor = await createUserSession(ctx, 'editor')
    warehouse = await createUserSession(ctx, 'warehouse')
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  it('requires authentication and manages a capped cart', async () => {
    expectError(await anonymousApi(ctx).get('/cart'), 401, 'SESSION_UNAUTHORIZED')
    const item = await product(50)
    const { session } = await customer()
    await session.api.post('/cart/items', { productId: item.id, quantity: 15 })
    const cart = await session.api.post('/cart/items', { productId: item.id, quantity: 15 })
    expect(cart.json().data.itemCount).toBe(20)
    expectError(
      await session.api.post('/cart/items', { productId: randomId() }),
      409,
      'ORDERS_ITEM_UNAVAILABLE',
    )
  })

  it('places an idempotent COD order in Tehran and reserves stock once', async () => {
    const item = await product()
    const { session, addressId } = await customer()
    await session.api.post('/cart/items', { productId: item.id, quantity: 2 })
    const key = `checkout-${uid()}`
    const first = await place(session, key, { addressId, paymentMethod: 'cod' })
    expectOk(first, 201, 'ORDERS_ORDER_PLACE_SUCCESS')
    expect(first.json().data).toMatchObject({
      status: 'preparing',
      paymentMethod: 'cod',
      itemsTotal: 200_000,
      shippingFee: 50_000,
      total: 250_000,
    })
    expect(await stockOf(item.id)).toBe(8)
    expect((await place(session, key, { addressId, paymentMethod: 'cod' })).statusCode).toBe(200)
    expect(await stockOf(item.id)).toBe(8)
  })

  it('holds online stock, marks payment, expires unpaid orders, and restores stock', async () => {
    const item = await product()
    const { session, addressId } = await customer('شیراز')
    await session.api.post('/cart/items', { productId: item.id, quantity: 2 })
    const response = await place(session, `checkout-${uid()}`, {
      addressId,
      paymentMethod: 'online',
    })
    const order = response.json().data
    expect(order.status).toBe('pending_payment')
    expect(await stockOf(item.id)).toBe(8)
    expect(await markPaid.execute(order.id)).toBe('paid')
    expect((await session.api.get(`/orders/${order.id}`)).json().data.status).toBe('preparing')

    const second = await product()
    const other = await customer()
    await other.session.api.post('/cart/items', { productId: second.id })
    const pending = (
      await place(other.session, `checkout-${uid()}`, {
        addressId: other.addressId,
        paymentMethod: 'online',
      })
    ).json().data
    expect(
      (await expire.execute(new Date(Date.now() + 31 * 60_000))).expired,
    ).toBeGreaterThanOrEqual(1)
    expect((await other.session.api.get(`/orders/${pending.id}`)).json().data.status).toBe(
      'cancelled',
    )
    expect(await stockOf(second.id)).toBe(10)
  })

  it('ships and delivers an order and exposes the tracking link', async () => {
    const item = await product()
    const { session, addressId } = await customer()
    await session.api.post('/cart/items', { productId: item.id })
    const order = (
      await place(session, `checkout-${uid()}`, { addressId, paymentMethod: 'cod' })
    ).json().data
    const courier = await post(admin.api, '/admin/shipping/couriers', {
      name: `پست-${uid()}`,
      trackingUrlTemplate: 'https://tracking.example/?code={code}',
    })
    const shipped = await warehouse.api.post(`/admin/orders/${order.id}/ship`, {
      courierId: courier.id,
      trackingCode: 'ABC12345',
    })
    expectOk(shipped, 200, 'ORDERS_ORDER_SHIP_SUCCESS')
    const detail = (await session.api.get(`/orders/${order.id}`)).json().data
    expect(detail.shipment.trackingUrl).toBe('https://tracking.example/?code=ABC12345')
    expectOk(
      await warehouse.api.post(`/admin/orders/${order.id}/deliver`),
      200,
      'ORDERS_ORDER_DELIVER_SUCCESS',
    )
  })

  describe('who may see what', () => {
    it('shows the commission to admins only', async () => {
      const item = await product()
      const { session, addressId } = await customer()
      await session.api.post('/cart/items', { productId: item.id, quantity: 2 })
      const order = (
        await place(session, `key-${uid()}`, { addressId, paymentMethod: 'online' })
      ).json().data
      await markPaid.execute(order.id)
      const support = await createUserSession(ctx, 'support')
      const hasCommission = (data: object) =>
        'commissionAmount' in data || 'commissionRateBp' in data

      expect(hasCommission((await admin.api.get(`/admin/orders/${order.id}`)).json().data)).toBe(
        true,
      )
      expect(hasCommission((await support.api.get(`/admin/orders/${order.id}`)).json().data)).toBe(
        false,
      )
      expect(
        hasCommission((await warehouse.api.get(`/admin/orders/${order.id}`)).json().data),
      ).toBe(false)
      expect(hasCommission((await session.api.get(`/orders/${order.id}`)).json().data)).toBe(false)
      expect(JSON.stringify((await support.api.get('/admin/orders')).json().data)).not.toContain(
        'ommission',
      )
      expect(JSON.stringify((await session.api.get('/orders')).json().data)).not.toContain(
        'ommission',
      )
    })
  })
})
