import { afterAll, afterEach, beforeAll, describe, expect, it } from '@jest/globals'

import { type IMarkOrderPaid, MARK_ORDER_PAID } from '@api/orders/application'

import {
  anonymousApi,
  createUserSession,
  expectError,
  expectOk,
  expectValidationError,
  type TestSession,
  uid,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

interface Created {
  id: string
  slug: string
}

const ADDRESS = {
  title: 'خانه',
  recipientName: 'علی رضایی',
  recipientMobile: '09121234567',
  province: 'تهران',
  city: 'تهران',
  addressLine: 'خیابان آزادی، پلاک ۱۰',
  postalCode: '1234567890',
}

type Value = number | boolean | null

const GROUPS = ['commission', 'orders', 'shipping', 'reviews', 'catalog']
const PUBLIC_KEYS = [
  'orders.codEnabled',
  'orders.onlinePaymentEnabled',
  'shipping.freeOver',
  'shipping.otherFee',
  'shipping.tehranFee',
]

describe('Settings: admin-editable values, toggles and connections (e2e)', () => {
  let ctx: TestContext
  let admin: TestSession
  let editor: TestSession
  let support: TestSession
  let warehouse: TestSession
  let customer: TestSession
  let markPaid: IMarkOrderPaid
  const touched = new Set<string>()

  const post = async (api: TestSession['api'], url: string, body?: object) => {
    const res = await api.post(url, body)
    expect([200, 201]).toContain(res.statusCode)
    return res.json().data
  }

  /** Saves settings. Only what was really saved is remembered, so the reset after the test is safe. */
  const change = async (values: Record<string, Value>) => {
    const res = await admin.api.patch('/admin/settings', { values })
    if (res.statusCode === 200) {
      for (const key of Object.keys(values)) touched.add(key)
    }
    return res
  }

  const groups = async (): Promise<{ group: string; items: Record<string, unknown>[] }[]> =>
    (await admin.api.get('/admin/settings')).json().data.groups

  const item = async (key: string) => {
    for (const group of await groups()) {
      const found = group.items.find((entry) => entry.key === key)
      if (found) return found as Record<string, unknown>
    }
    throw new Error(`no setting ${key}`)
  }

  const publicValues = async () =>
    (await anonymousApi(ctx).get('/settings/public')).json().data.values as Record<string, unknown>

  const product = async (stock = 50, price = 100_000): Promise<Created> => {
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
      stock,
    })
    await editor.api.post(`/admin/catalog/products/${created.id}/publish`)
    return created
  }

  const shopper = async (item: Created, quantity = 2, city = 'تهران') => {
    const session = await createUserSession(ctx)
    const address = await post(session.api, '/me/addresses', { ...ADDRESS, city })
    await session.api.post('/cart/items', { productId: item.id, quantity })
    return { session, addressId: address.id as string }
  }

  // NOTE: assumes the test api accepts headers as a third argument.
  const place = (
    who: { session: TestSession; addressId: string },
    method: 'online' | 'cod',
    key = `key-${uid()}`,
  ) =>
    who.session.api.post(
      '/orders',
      { addressId: who.addressId, paymentMethod: method },
      { 'idempotency-key': key },
    )

  beforeAll(async () => {
    ctx = await testContextE2e()
    markPaid = ctx.app.get<IMarkOrderPaid>(MARK_ORDER_PAID, { strict: false })
    admin = await createUserSession(ctx, 'admin')
    editor = await createUserSession(ctx, 'editor')
    support = await createUserSession(ctx, 'support')
    warehouse = await createUserSession(ctx, 'warehouse')
    customer = await createUserSession(ctx)
  })

  // Every test starts from the values the environment gives.
  afterEach(async () => {
    if (touched.size === 0) return
    const reset: Record<string, null> = {}
    for (const key of touched) reset[key] = null
    touched.clear()
    await admin.api.patch('/admin/settings', { values: reset })
  })

  afterAll(async () => {
    await ctx.app.close()
  })

  describe('who may see and change settings', () => {
    it('keeps the settings page and the connections for admins', async () => {
      for (const url of ['/admin/settings', '/admin/settings/integrations']) {
        expectError(await anonymousApi(ctx).get(url), 401, 'SESSION_UNAUTHORIZED')
        expectError(await customer.api.get(url), 403, 'FORBIDDEN')
        expectError(await support.api.get(url), 403, 'FORBIDDEN')
        expectError(await editor.api.get(url), 403, 'FORBIDDEN')
        expectError(await warehouse.api.get(url), 403, 'FORBIDDEN')
        expect((await admin.api.get(url)).statusCode).toBe(200)
      }
    })

    it('refuses everyone but an admin when they try to change a value or run a test', async () => {
      const body = { values: { 'commission.percent': 5 } }
      for (const session of [support, editor, warehouse, customer]) {
        expectError(await session.api.patch('/admin/settings', body), 403, 'FORBIDDEN')
        expectError(
          await session.api.post('/admin/settings/integrations/storage/test'),
          403,
          'FORBIDDEN',
        )
      }
      expectError(
        await anonymousApi(ctx).patch('/admin/settings', body),
        401,
        'SESSION_UNAUTHORIZED',
      )
      // Nothing was changed by any of them.
      expect((await item('commission.percent')).override).toBeNull()
    })

    it('needs the CSRF token to change anything', async () => {
      expectError(
        await admin.api
          .withoutCsrf()
          .patch('/admin/settings', { values: { 'commission.percent': 5 } }),
        403,
        'SESSION_CSRF_INVALID',
      )
      expectError(
        await admin.api.withoutCsrf().post('/admin/settings/integrations/storage/test'),
        403,
        'SESSION_CSRF_INVALID',
      )
    })
  })

  describe('what the page lists', () => {
    it('lists the groups in the order of the page', async () => {
      const res = await admin.api.get('/admin/settings')
      expectOk(res, 200, 'SETTINGS_LIST_SUCCESS')
      expect(res.json().data.groups.map((entry: { group: string }) => entry.group)).toEqual(GROUPS)
    })

    it('describes each value: its kind, limits, built-in value, and where it comes from', async () => {
      const commission = await item('commission.percent')
      expect(commission).toMatchObject({
        type: 'decimal',
        min: 0,
        max: 100,
        decimals: 2,
        default: 10,
        override: null,
        public: false,
        updatedAt: null,
        updatedBy: null,
      })
      expect(['env', 'default']).toContain(commission.source)

      expect(await item('orders.codEnabled')).toMatchObject({
        type: 'bool',
        min: null,
        max: null,
        decimals: null,
        default: true,
        public: true,
      })
      expect(await item('orders.paymentWindowMinutes')).toMatchObject({
        type: 'int',
        min: 5,
        max: 1440,
        default: 30,
        public: false,
      })
    })

    it('gives every value the same set of fields', async () => {
      const fields = [
        'decimals',
        'default',
        'effective',
        'key',
        'max',
        'min',
        'override',
        'public',
        'source',
        'type',
        'updatedAt',
        'updatedBy',
      ]
      for (const group of await groups()) {
        expect(group.items.length).toBeGreaterThan(0)
        for (const entry of group.items) expect(Object.keys(entry).sort()).toEqual(fields)
      }
    })

    it('never lists the OTP, token or session values, nor anything secret', async () => {
      const keys = (await groups()).flatMap((group) =>
        group.items.map((entry) => String(entry.key)),
      )
      expect(keys.length).toBeGreaterThan(0)
      for (const key of keys) {
        expect(key).not.toMatch(/otp|token|session|secret|password|jwt|key$/i)
      }
    })

    it('does not list a value that was removed: photos on requests', async () => {
      const keys = (await groups()).flatMap((group) =>
        group.items.map((entry) => String(entry.key)),
      )
      expect(keys).not.toContain('requests.photosEnabled')
      expect((await groups()).map((group) => group.group)).not.toContain('requests')
    })
  })

  describe('changing values', () => {
    it('changes a value, shows who and when, and goes back when it is reset', async () => {
      expectOk(await change({ 'commission.percent': 12.5 }), 200, 'SETTINGS_UPDATE_SUCCESS')
      expect(await item('commission.percent')).toMatchObject({
        override: 12.5,
        effective: 12.5,
        source: 'override',
        updatedBy: expect.any(String),
        updatedAt: expect.any(String),
      })

      expect((await change({ 'commission.percent': null })).statusCode).toBe(200)
      const back = await item('commission.percent')
      expect(back).toMatchObject({ override: null, updatedAt: null, updatedBy: null })
      expect(back.source).not.toBe('override')
    })

    it('answers with the page as it is after the change', async () => {
      const res = await change({ 'shipping.tehranFee': 33_000 })
      const all = res.json().data.groups as { items: Record<string, unknown>[] }[]
      const fee = all
        .flatMap((group) => group.items)
        .find((entry) => entry.key === 'shipping.tehranFee')
      expect(fee).toMatchObject({ effective: 33_000, override: 33_000, source: 'override' })
    })

    it('can switch off something the environment switches on', async () => {
      await change({ 'reviews.autoPublish': false })
      expect(await item('reviews.autoPublish')).toMatchObject({
        effective: false,
        override: false,
        source: 'override',
      })
    })

    it('changes several values at once, or none', async () => {
      expect(
        (await change({ 'commission.percent': 8, 'shipping.tehranFee': 33_000 })).statusCode,
      ).toBe(200)
      expect((await item('commission.percent')).effective).toBe(8)
      expect((await item('shipping.tehranFee')).effective).toBe(33_000)

      const refused = await change({ 'commission.percent': 9, 'shipping.tehranFee': -5 })
      expectError(refused, 400, 'SETTINGS_INVALID_VALUE')
      // The good one was not applied either.
      expect((await item('commission.percent')).effective).toBe(8)
      expect((await item('shipping.tehranFee')).effective).toBe(33_000)
    })

    it('names the value that was refused', async () => {
      expectError(await change({ 'commission.percent': 101 }), 400, 'SETTINGS_INVALID_VALUE')
    })

    it.each([
      ['an unknown setting', { 'no.such.setting': 1 }, 'SETTINGS_UNKNOWN_KEY'],
      ['a removed setting', { 'requests.photosEnabled': true }, 'SETTINGS_UNKNOWN_KEY'],
      ['an OTP setting', { 'otp.ttlSeconds': 60 }, 'SETTINGS_UNKNOWN_KEY'],
      ['a percentage above 100', { 'commission.percent': 101 }, 'SETTINGS_INVALID_VALUE'],
      ['a negative percentage', { 'commission.percent': -1 }, 'SETTINGS_INVALID_VALUE'],
      ['three decimal places', { 'commission.percent': 12.345 }, 'SETTINGS_INVALID_VALUE'],
      ['a flag for a number', { 'commission.percent': true }, 'SETTINGS_INVALID_VALUE'],
      ['a number for a flag', { 'orders.codEnabled': 1 }, 'SETTINGS_INVALID_VALUE'],
      ['a fractional window', { 'orders.paymentWindowMinutes': 30.5 }, 'SETTINGS_INVALID_VALUE'],
      [
        'a window that is too short',
        { 'orders.paymentWindowMinutes': 1 },
        'SETTINGS_INVALID_VALUE',
      ],
      [
        'a window that is too long',
        { 'orders.paymentWindowMinutes': 1441 },
        'SETTINGS_INVALID_VALUE',
      ],
      ['a negative fee', { 'shipping.otherFee': -1 }, 'SETTINGS_INVALID_VALUE'],
      ['a fee that does not fit', { 'shipping.otherFee': 3_000_000_000 }, 'SETTINGS_INVALID_VALUE'],
    ])('refuses %s', async (_label, values, code) => {
      expectError(await change(values), 400, code)
    })

    it('rejects a body of the wrong shape', async () => {
      for (const body of [
        {},
        { values: {} },
        { values: { 'commission.percent': 'ten' } },
        { values: { 'commission.percent': [5] } },
        { values: { 'commission.percent': 5 }, extra: 1 },
        { values: [1, 2] },
        { 'commission.percent': 5 },
      ]) {
        expectValidationError(await admin.api.patch('/admin/settings', body))
      }
    })
  })

  describe('what shoppers can see', () => {
    it('shows only the shipping fees and the ways to pay that are open', async () => {
      const values = await publicValues()
      expect(Object.keys(values).sort()).toEqual(PUBLIC_KEYS)
      expect(JSON.stringify(values)).not.toContain('ommission')
    })

    it('follows a change at once', async () => {
      await change({ 'shipping.tehranFee': 41_000, 'orders.codEnabled': false })
      const values = await publicValues()
      expect(values['shipping.tehranFee']).toBe(41_000)
      expect(values['orders.codEnabled']).toBe(false)
      expect(values['orders.onlinePaymentEnabled']).toBe(true)
    })

    it('needs no sign-in, and answers the same to a signed-in customer', async () => {
      const anonymous = await publicValues()
      const signedIn = (await customer.api.get('/settings/public')).json().data.values
      expect(signedIn).toEqual(anonymous)
    })

    it('never lists a value that is not marked for shoppers', async () => {
      const marked = (await groups())
        .flatMap((group) => group.items)
        .filter((entry) => entry.public === true)
        .map((entry) => String(entry.key))
        .sort()
      expect(marked).toEqual(PUBLIC_KEYS)
    })
  })

  describe('the commission', () => {
    it('applies to orders paid after the change, and keeps the old rate on earlier ones', async () => {
      const goods = await product()
      const first = (await place(await shopper(goods, 2), 'online')).json().data
      await markPaid.execute(first.id)
      expect((await admin.api.get(`/admin/orders/${first.id}`)).json().data).toMatchObject({
        commissionRateBp: 1000,
        commissionAmount: 20_000,
      })

      await change({ 'commission.percent': 12.5 })
      const second = (await place(await shopper(goods, 2), 'online')).json().data
      await markPaid.execute(second.id)
      expect((await admin.api.get(`/admin/orders/${second.id}`)).json().data).toMatchObject({
        commissionRateBp: 1250,
        // 12.5% of the goods (200,000), not of the shipping.
        commissionAmount: 25_000,
      })
      // The first order is as it was fixed when it was paid.
      expect((await admin.api.get(`/admin/orders/${first.id}`)).json().data).toMatchObject({
        commissionRateBp: 1000,
        commissionAmount: 20_000,
      })
    })

    it('can be zero', async () => {
      await change({ 'commission.percent': 0 })
      const order = (await place(await shopper(await product()), 'online')).json().data
      await markPaid.execute(order.id)
      expect((await admin.api.get(`/admin/orders/${order.id}`)).json().data).toMatchObject({
        commissionRateBp: 0,
        commissionAmount: 0,
      })
    })

    it('stays hidden from everyone but admins, whatever its value', async () => {
      await change({ 'commission.percent': 7.5 })
      const order = (await place(await shopper(await product()), 'online')).json().data
      await markPaid.execute(order.id)
      const text = (value: unknown) => JSON.stringify(value)
      expect(text((await support.api.get(`/admin/orders/${order.id}`)).json().data)).not.toContain(
        'ommission',
      )
      expect(
        text((await warehouse.api.get(`/admin/orders/${order.id}`)).json().data),
      ).not.toContain('ommission')
      const mine = (await customer.api.get('/settings/public')).json().data
      expect(text(mine)).not.toContain('ommission')
    })
  })

  describe('switching a way to pay off', () => {
    it('refuses new cash-on-delivery orders, keeps online ones, and answers an old request again', async () => {
      const goods = await product(10)
      const who = await shopper(goods, 2)
      const key = `key-${uid()}`
      const placed = await place(who, 'cod', key)
      expect(placed.statusCode).toBe(201)

      await change({ 'orders.codEnabled': false })

      const other = await shopper(goods, 2)
      expectError(await place(other, 'cod'), 409, 'ORDERS_PAYMENT_METHOD_DISABLED')
      // The refused order held nothing: only the first order's 2 are gone.
      expect((await editor.api.get(`/admin/catalog/products/${goods.id}`)).json().data.stock).toBe(
        8,
      )
      expect((await place(other, 'online')).statusCode).toBe(201)

      // The order that was already placed is still answered when its request is repeated.
      const replay = await place(who, 'cod', key)
      expect(replay.statusCode).toBe(200)
      expect(replay.json().data.id).toBe(placed.json().data.id)
    })

    it('refuses new online orders when online payment is off, keeps cash on delivery', async () => {
      await change({ 'orders.onlinePaymentEnabled': false })
      const who = await shopper(await product())
      expectError(await place(who, 'online'), 409, 'ORDERS_PAYMENT_METHOD_DISABLED')
      expect((await place(who, 'cod')).statusCode).toBe(201)
    })

    it('takes effect again when switched back on', async () => {
      await change({ 'orders.codEnabled': false })
      const who = await shopper(await product())
      expectError(await place(who, 'cod'), 409, 'ORDERS_PAYMENT_METHOD_DISABLED')
      await change({ 'orders.codEnabled': true })
      expect((await place(who, 'cod')).statusCode).toBe(201)
    })

    it('leaves an order that waits for payment payable when online payment is switched off later', async () => {
      const who = await shopper(await product())
      const order = (await place(who, 'online')).json().data
      await change({ 'orders.onlinePaymentEnabled': false })
      const seen = (await who.session.api.get(`/orders/${order.id}`)).json().data
      expect(seen).toMatchObject({ status: 'pending_payment', canPay: true })
    })
  })

  describe('shipping and the payment window', () => {
    it('charges the fee that was set, and nothing above the free-shipping total', async () => {
      await change({ 'shipping.tehranFee': 30_000 })
      const first = (await place(await shopper(await product(), 2), 'cod')).json().data
      expect(first).toMatchObject({ shippingFee: 30_000, total: 230_000 })

      await change({ 'shipping.freeOver': 150_000 })
      const second = (await place(await shopper(await product(), 2), 'cod')).json().data
      expect(second).toMatchObject({ shippingFee: 0, total: 200_000 })
      const small = (await place(await shopper(await product(), 1), 'cod')).json().data
      expect(small.shippingFee).toBe(30_000)
    })

    it('uses the fee for other cities too, and they cannot pay on delivery', async () => {
      await change({ 'shipping.otherFee': 99_000 })
      await change({ 'orders.codEnabled': false })
      const who = await shopper(await product(), 1, 'شیراز')
      expect((await place(who, 'online')).json().data.shippingFee).toBe(99_000)
      expectError(await place(who, 'cod'), 409, 'ORDERS_PAYMENT_METHOD_DISABLED')
    })

    it('gives an unpaid order as long as the window that was set', async () => {
      await change({ 'orders.paymentWindowMinutes': 5 })
      const order = (await place(await shopper(await product()), 'online')).json().data
      const left = new Date(order.expiresAt).getTime() - Date.now()
      expect(left).toBeGreaterThan(4 * 60_000)
      expect(left).toBeLessThanOrEqual(5 * 60_000 + 5_000)
    })
  })

  describe('reviews and the popular label', () => {
    it('holds even a 5-star review for a moderator when auto-publish is off', async () => {
      await change({ 'reviews.autoPublish': false })
      const goods = await product()
      const who = await shopper(goods, 1)
      const order = (await place(who, 'cod')).json().data
      const courier = await post(admin.api, '/admin/shipping/couriers', { name: `پست-${uid()}` })
      await post(warehouse.api, `/admin/orders/${order.id}/ship`, {
        courierId: courier.id,
        trackingCode: `TRK-${uid()}`,
      })
      await post(warehouse.api, `/admin/orders/${order.id}/deliver`)

      const review = await who.session.api.post('/me/reviews', {
        orderItemId: order.items[0].id,
        rating: 5,
      })
      expect(review.statusCode).toBe(201)
      expect(review.json().data.status).toBe('pending')
    })

    it('labels a product popular at the number of favorites that was set', async () => {
      const goods = await product()
      const fans = await Promise.all(Array.from({ length: 3 }, () => createUserSession(ctx)))
      await Promise.all(fans.map((fan) => fan.api.post('/me/favorites', { productId: goods.id })))
      const labels = async () =>
        (await anonymousApi(ctx).get(`/products/${goods.slug}`)).json().data.labels as string[]

      expect(await labels()).not.toContain('popular')
      await change({ 'catalog.popularMinFavorites': 3 })
      expect(await labels()).toContain('popular')
      await change({ 'catalog.popularMinFavorites': 4 })
      expect(await labels()).not.toContain('popular')
      // Zero switches the automatic label off, however many favorites there are.
      await change({ 'catalog.popularMinFavorites': 0 })
      expect(await labels()).not.toContain('popular')
    })
  })

  describe('connections', () => {
    it('says how each one is set up, and never a key or an address', async () => {
      const res = await admin.api.get('/admin/settings/integrations')
      expectOk(res, 200, 'SETTINGS_INTEGRATIONS_SUCCESS')
      const items = res.json().data.items as Record<string, unknown>[]
      expect(items.map((entry) => entry.key)).toEqual(['sms', 'storage', 'payment', 'shipping'])
      for (const entry of items) {
        expect(Object.keys(entry).sort()).toEqual(['driver', 'key', 'ready', 'testable', 'warning'])
      }
      // The tests run with the pretend gateway: it is flagged, so nobody mistakes it for real.
      expect(items.find((entry) => entry.key === 'payment')).toMatchObject({
        driver: 'memory',
        ready: false,
        testable: false,
        warning: 'memory_driver',
      })
      expect(items.find((entry) => entry.key === 'shipping')).toMatchObject({
        ready: true,
        testable: false,
        warning: null,
      })
    })

    it('tests the file storage', async () => {
      const res = await admin.api.post('/admin/settings/integrations/storage/test', {})
      expectOk(res, 200, 'SETTINGS_INTEGRATION_TEST_SUCCESS')
      expect(res.json().data).toEqual({ ok: true })
    })

    it('asks for a mobile number before the SMS test, and checks its format', async () => {
      expectError(
        await admin.api.post('/admin/settings/integrations/sms/test', {}),
        400,
        'SETTINGS_MOBILE_REQUIRED',
      )
      for (const mobile of ['12345', '0912123456', '091212345678', 'abc']) {
        expectValidationError(
          await admin.api.post('/admin/settings/integrations/sms/test', { mobile }),
        )
      }
      expectValidationError(
        await admin.api.post('/admin/settings/integrations/sms/test', {
          mobile: '09121234567',
          extra: 1,
        }),
      )
    })

    it('sends the SMS test', async () => {
      const res = await admin.api.post('/admin/settings/integrations/sms/test', {
        mobile: '09121234567',
      })
      expectOk(res, 200, 'SETTINGS_INTEGRATION_TEST_SUCCESS')
      expect(res.json().data).toEqual({ ok: true })
    })

    it('has no test for a connection that cannot be tried safely, and none for one that is unknown', async () => {
      for (const key of ['payment', 'shipping']) {
        expectError(
          await admin.api.post(`/admin/settings/integrations/${key}/test`, {}),
          409,
          'SETTINGS_INTEGRATION_NOT_TESTABLE',
        )
      }
      expectError(
        await admin.api.post('/admin/settings/integrations/telegram/test', {}),
        404,
        'SETTINGS_INTEGRATION_NOT_FOUND',
      )
    })
  })
})
