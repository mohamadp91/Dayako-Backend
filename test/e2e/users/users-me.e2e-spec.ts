import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import {
  createUserSession,
  expectError,
  expectOk,
  expectValidationError,
  randomId,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

const address = {
  title: 'منزل',
  recipientName: 'علی رضایی',
  recipientMobile: '09121234567',
  province: 'تهران',
  city: 'تهران',
  addressLine: 'خیابان آزادی، پلاک ۱۲',
  postalCode: '1234567890',
}

describe('Users: my profile and addresses (e2e)', () => {
  let ctx: TestContext
  beforeAll(async () => {
    ctx = await testContextE2e()
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  it('returns exactly the public profile fields', async () => {
    const { api, mobile } = await createUserSession(ctx)
    const res = await api.get('/me')
    expectOk(res, 200, 'USERS_ME_SUCCESS')
    expect(res.json().data).toEqual({
      id: expect.any(String),
      mobile,
      firstName: null,
      lastName: null,
      role: 'customer',
      status: 'active',
      createdAt: expect.any(String),
    })
    expect(res.body).not.toContain('internalNote')
  })

  describe('profile', () => {
    it('saves the name and normalizes Arabic letters', async () => {
      const { api } = await createUserSession(ctx)
      const saved = await api.patch('/me', { firstName: 'علي', lastName: 'رضايي' })
      expectOk(saved, 200, 'USERS_PROFILE_UPDATE_SUCCESS')
      const me = (await api.get('/me')).json().data
      expect([me.firstName, me.lastName]).toEqual(['علی', 'رضایی'])
    })

    it.each([
      ['a missing last name', { firstName: 'علی' }],
      ['an empty first name', { firstName: '', lastName: 'رضایی' }],
      ['a first name that is too long', { firstName: 'x'.repeat(51), lastName: 'رضایی' }],
      ['a role smuggled in', { firstName: 'علی', lastName: 'رضایی', role: 'admin' }],
    ])('rejects %s', async (_label, body) => {
      const { api } = await createUserSession(ctx)
      expectValidationError(await api.patch('/me', body))
    })

    it('cannot be used to change the role', async () => {
      const { api } = await createUserSession(ctx)
      await api.patch('/me', { firstName: 'علی', lastName: 'رضایی', role: 'admin' })
      expect((await api.get('/me')).json().data.role).toBe('customer')
    })
  })

  describe('addresses', () => {
    it('makes the first address the default and the next ones not', async () => {
      const { api } = await createUserSession(ctx)
      const first = await api.post('/me/addresses', address)
      expectOk(first, 201, 'USERS_ADDRESS_CREATE_SUCCESS')
      expect(first.json().data).toEqual({
        ...address,
        id: expect.any(String),
        isDefault: true,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      })
      const second = await api.post('/me/addresses', { ...address, title: 'محل کار' })
      expect(second.json().data.isDefault).toBe(false)
    })

    it('moves the default when another address asks for it', async () => {
      const { api } = await createUserSession(ctx)
      await api.post('/me/addresses', address)
      const second = (await api.post('/me/addresses', { ...address, title: 'محل کار' })).json().data
      const updated = await api.patch(`/me/addresses/${second.id}`, { isDefault: true })
      expectOk(updated, 200, 'USERS_ADDRESS_UPDATE_SUCCESS')
      const items = (await api.get('/me/addresses')).json().data.items
      expect(items.filter((item: { isDefault: boolean }) => item.isDefault)).toHaveLength(1)
      expect(items[0].id).toBe(second.id)
    })

    it.each([
      ['a missing city', { ...address, city: undefined }],
      ['a short postal code', { ...address, postalCode: '123' }],
      ['a bad recipient mobile', { ...address, recipientMobile: '0912' }],
      ['a too long address', { ...address, addressLine: 'x'.repeat(301) }],
      ['an unknown field', { ...address, userId: randomId() }],
    ])('rejects %s', async (_label, body) => {
      const { api } = await createUserSession(ctx)
      expectValidationError(await api.post('/me/addresses', body))
    })

    it('rejects an empty update', async () => {
      const { api } = await createUserSession(ctx)
      const created = (await api.post('/me/addresses', address)).json().data
      expectValidationError(await api.patch(`/me/addresses/${created.id}`, {}))
    })

    it('deletes an address and then reports it missing', async () => {
      const { api } = await createUserSession(ctx)
      const created = (await api.post('/me/addresses', address)).json().data
      expectOk(await api.delete(`/me/addresses/${created.id}`), 200, 'USERS_ADDRESS_DELETE_SUCCESS')
      expectError(await api.delete(`/me/addresses/${created.id}`), 404, 'USERS_ADDRESS_NOT_FOUND')
    })

    it("treats someone else's address exactly like a missing one", async () => {
      const owner = await createUserSession(ctx)
      const other = await createUserSession(ctx)
      const created = (await owner.api.post('/me/addresses', address)).json().data
      expectError(
        await other.api.patch(`/me/addresses/${created.id}`, { title: 'x' }),
        404,
        'USERS_ADDRESS_NOT_FOUND',
      )
      expectError(
        await other.api.delete(`/me/addresses/${created.id}`),
        404,
        'USERS_ADDRESS_NOT_FOUND',
      )
      expectError(
        await other.api.patch(`/me/addresses/${randomId()}`, { title: 'x' }),
        404,
        'USERS_ADDRESS_NOT_FOUND',
      )
    })

    it('stops at ten addresses', async () => {
      const { api } = await createUserSession(ctx)
      for (let i = 0; i < 10; i++)
        expect((await api.post('/me/addresses', address)).statusCode).toBe(201)
      expectError(await api.post('/me/addresses', address), 409, 'USERS_ADDRESS_LIMIT_REACHED')
    })

    it('rejects a malformed id', async () => {
      const { api } = await createUserSession(ctx)
      expectValidationError(await api.delete('/me/addresses/not-a-uuid'))
    })
  })
})
