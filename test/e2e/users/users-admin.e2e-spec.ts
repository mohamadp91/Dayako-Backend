import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import {
  anonymousApi,
  createUserSession,
  expectError,
  expectOk,
  expectValidationError,
  loginAs,
  randomId,
  randomMobile,
  type TestSession,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

describe('Users: administration (e2e)', () => {
  let ctx: TestContext
  let admin: TestSession
  let customer: TestSession
  let support: TestSession

  beforeAll(async () => {
    ctx = await testContextE2e()
    admin = await createUserSession(ctx, 'admin')
    customer = await createUserSession(ctx)
    support = await createUserSession(ctx, 'support')
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  describe('who may call the admin routes', () => {
    it.each([
      ['an anonymous visitor', 401, 'SESSION_UNAUTHORIZED'],
      ['a customer', 403, 'FORBIDDEN'],
      ['a support agent', 403, 'FORBIDDEN'],
    ])('closes the user list to %s', async (who, status, code) => {
      const api =
        who === 'an anonymous visitor'
          ? anonymousApi(ctx)
          : who === 'a customer'
            ? customer.api
            : support.api
      expectError(await api.get('/admin/users'), status, code)
    })

    it('stops a customer from promoting themselves', async () => {
      const promote = await customer.api.patch(`/admin/users/${customer.userId}/role`, {
        role: 'admin',
      })
      expectError(promote, 403, 'FORBIDDEN')
      const staff = await customer.api.post('/admin/staff', {
        mobile: randomMobile(),
        role: 'admin',
      })
      expectError(staff, 403, 'FORBIDDEN')
      expect((await customer.api.get('/me')).json().data.role).toBe('customer')
    })

    it('requires the CSRF token on admin writes', async () => {
      const res = await admin.api
        .withoutCsrf()
        .patch(`/admin/users/${customer.userId}/status`, { status: 'active' })
      expectError(res, 403, 'SESSION_CSRF_INVALID')
    })
  })

  describe('listing', () => {
    it('returns masked mobiles in a paged envelope', async () => {
      const res = await admin.api.get(`/admin/users?q=${customer.mobile.slice(-6)}`)
      expectOk(res, 200, 'USERS_ADMIN_LIST_SUCCESS')
      const { items, total, page, pageSize } = res.json().data
      expect([page, pageSize]).toEqual([1, 20])
      expect(total).toBeGreaterThanOrEqual(1)
      const found = items.find((item: { id: string }) => item.id === customer.userId)
      expect(found).toEqual({
        id: customer.userId,
        firstName: null,
        lastName: null,
        mobile: `${customer.mobile.slice(0, 4)} *** ${customer.mobile.slice(-4)}`,
        role: 'customer',
        status: 'active',
        lastLoginAt: expect.any(String),
        createdAt: expect.any(String),
      })
    })

    it('filters by role', async () => {
      const items = (await admin.api.get('/admin/users?role=support&pageSize=100')).json().data
        .items
      expect(items.length).toBeGreaterThanOrEqual(1)
      expect(items.every((item: { role: string }) => item.role === 'support')).toBe(true)
    })

    it.each([
      ['a page size of 0', 'pageSize=0'],
      ['a page size above 100', 'pageSize=101'],
      ['a page size that is not a number', 'pageSize=abc'],
      ['page 0', 'page=0'],
      ['an unknown role', 'role=owner'],
      ['an unknown filter', 'sort=mobile'],
    ])('rejects %s', async (_label, query) => {
      expectValidationError(await admin.api.get(`/admin/users?${query}`))
    })
  })

  describe('detail and notes', () => {
    it('shows the full mobile and the internal note only to the admin', async () => {
      const saved = await admin.api.put(`/admin/users/${customer.userId}/note`, {
        note: 'calls often',
      })
      expectOk(saved, 200, 'USERS_NOTE_UPDATE_SUCCESS')

      const detail = (await admin.api.get(`/admin/users/${customer.userId}`)).json().data
      expect(detail.mobile).toBe(customer.mobile)
      expect(detail.internalNote).toBe('calls often')
      expect((await customer.api.get('/me')).body).not.toContain('calls often')
    })

    it('reports an unknown user', async () => {
      expectError(await admin.api.get(`/admin/users/${randomId()}`), 404, 'USERS_USER_NOT_FOUND')
    })
  })

  describe('staff and roles', () => {
    it('lets a new staff member sign in with the role they were given', async () => {
      const mobile = randomMobile()
      const created = await admin.api.post('/admin/staff', { mobile, role: 'warehouse' })
      expectOk(created, 201, 'USERS_STAFF_CREATE_SUCCESS')
      const api = await loginAs(ctx, mobile)
      expect((await api.get('/me')).json().data.role).toBe('warehouse')
      expectError(await api.get('/admin/users'), 403, 'FORBIDDEN')
    })

    it('creating the same staff member twice at once never fails', async () => {
      const mobile = randomMobile()
      const results = await Promise.all([
        admin.api.clone().post('/admin/staff', { mobile, role: 'editor' }),
        admin.api.clone().post('/admin/staff', { mobile, role: 'editor' }),
      ])
      expect(results.map((res) => res.statusCode)).toEqual([201, 201])
    })

    it('rejects an unknown role', async () => {
      expectValidationError(
        await admin.api.post('/admin/staff', { mobile: randomMobile(), role: 'customer' }),
      )
    })

    it("refuses to change the admin's own role or status", async () => {
      const role = await admin.api.patch(`/admin/users/${admin.userId}/role`, { role: 'customer' })
      expectError(role, 403, 'USERS_CANNOT_MODIFY_SELF')
      const status = await admin.api.patch(`/admin/users/${admin.userId}/status`, {
        status: 'blocked',
      })
      expectError(status, 403, 'USERS_CANNOT_MODIFY_SELF')
    })

    it('applies a demotion on the very next request', async () => {
      const other = await createUserSession(ctx, 'admin')
      expect((await other.api.get('/admin/users')).statusCode).toBe(200)
      const demoted = await admin.api.patch(`/admin/users/${other.userId}/role`, {
        role: 'customer',
      })
      expectOk(demoted, 200, 'USERS_ROLE_UPDATE_SUCCESS')
      expectError(await other.api.get('/admin/users'), 403, 'FORBIDDEN')
    })
  })

  describe('blocking', () => {
    it('cuts a live session at once and restores it when unblocked', async () => {
      const victim = await createUserSession(ctx)
      const blocked = await admin.api.patch(`/admin/users/${victim.userId}/status`, {
        status: 'blocked',
      })
      expectOk(blocked, 200, 'USERS_STATUS_UPDATE_SUCCESS')
      expectError(await victim.api.get('/me'), 401, 'SESSION_UNAUTHORIZED')
      expectError(await victim.api.post('/auth/refresh'), 401, 'SESSION_INVALID_REFRESH')

      await admin.api.patch(`/admin/users/${victim.userId}/status`, { status: 'active' })
      const again = await loginAs(ctx, victim.mobile)
      expect((await again.get('/me')).statusCode).toBe(200)
    })

    it.each([
      ['an unknown status', { status: 'banned' }],
      ['no status', {}],
    ])('rejects %s', async (_label, body) => {
      expectValidationError(await admin.api.patch(`/admin/users/${customer.userId}/status`, body))
    })
  })
})
