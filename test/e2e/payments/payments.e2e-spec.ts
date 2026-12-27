import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import { MemoryPaymentGateway, PAYMENT_GATEWAY } from '@api/payments/infrastructure'

import {
  anonymousApi,
  createUserSession,
  expectOk,
  type TestSession,
  uid,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

describe('Payments (e2e)', () => {
  let ctx: TestContext
  let editor: TestSession
  let customer: TestSession
  let gateway: MemoryPaymentGateway

  const post = async (api: TestSession['api'], url: string, body?: object) => {
    const response = await api.post(url, body)
    expect([200, 201]).toContain(response.statusCode)
    return response.json().data
  }

  beforeAll(async () => {
    ctx = await testContextE2e()
    gateway = ctx.app.get<MemoryPaymentGateway>(PAYMENT_GATEWAY, { strict: false })
    editor = await createUserSession(ctx, 'editor')
    customer = await createUserSession(ctx)
  })

  afterAll(async () => ctx.app.close())

  it('starts and confirms an online payment through the gateway callback', async () => {
    const category = await post(editor.api, '/admin/catalog/categories', {
      slug: `c-${uid()}`,
      name: 'دسته',
    })
    const product = await post(editor.api, '/admin/catalog/products', {
      slug: `p-${uid()}`,
      sku: `SKU-${uid()}`,
      name: 'لنت ترمز',
      categoryId: category.id,
      price: 100_000,
      stock: 5,
    })
    await editor.api.post(`/admin/catalog/products/${product.id}/publish`)
    const address = await post(customer.api, '/me/addresses', {
      title: 'خانه',
      recipientName: 'علی رضایی',
      recipientMobile: '09121234567',
      province: 'تهران',
      city: 'تهران',
      addressLine: 'خیابان آزادی',
      postalCode: '1234567890',
    })
    await customer.api.post('/cart/items', { productId: product.id, quantity: 1 })
    const created = await customer.api.post(
      '/orders',
      { addressId: address.id, paymentMethod: 'online' },
      { 'idempotency-key': `key-${uid()}` },
    )
    const order = created.json().data
    const started = await customer.api.post(`/orders/${order.id}/pay`)
    expectOk(started, 200, 'PAYMENTS_PAY_START_SUCCESS')
    const { redirectUrl } = started.json().data
    const authority = MemoryPaymentGateway.authorityOf(redirectUrl)
    gateway.approve(authority)
    const callback = await anonymousApi(ctx).get(
      `/payments/callback?authority=${authority}&status=OK`,
    )
    expectOk(callback, 200, 'PAYMENTS_CALLBACK_SUCCESS')
    expect(callback.json().data).toMatchObject({
      status: 'paid',
      orderId: order.id,
      orderCode: order.code,
    })
    expect((await customer.api.get(`/orders/${order.id}`)).json().data.paymentStatus).toBe('paid')
  })
})
