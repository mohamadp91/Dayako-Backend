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

const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])
const TEXT = Uint8Array.from([0x68, 0x65, 0x6c, 0x6c, 0x6f])

describe('Catalog: categories, brands and vehicle models (e2e)', () => {
  let ctx: TestContext
  let admin: TestSession
  let editor: TestSession
  let warehouse: TestSession
  let customer: TestSession
  let storage: MemoryFileStorage

  const category = async (extra: Record<string, unknown> = {}) => {
    const res = await editor.api.post('/admin/catalog/categories', {
      slug: `cat-${uid()}`,
      name: 'ترمز',
      ...extra,
    })
    expect(res.statusCode).toBe(201)
    return res.json().data as { id: string; slug: string }
  }

  const brand = async (extra: Record<string, unknown> = {}) => {
    const res = await editor.api.post('/admin/catalog/brands', {
      slug: `brand-${uid()}`,
      name: 'سایپا',
      ...extra,
    })
    expect(res.statusCode).toBe(201)
    return res.json().data as { id: string; slug: string }
  }

  beforeAll(async () => {
    ctx = await testContextE2e()
    storage = ctx.app.get<MemoryFileStorage>(FILE_STORAGE)
    admin = await createUserSession(ctx, 'admin')
    editor = await createUserSession(ctx, 'editor')
    warehouse = await createUserSession(ctx, 'warehouse')
    customer = await createUserSession(ctx)
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  describe('who may manage the catalog', () => {
    it.each([
      ['an anonymous visitor', 401, 'SESSION_UNAUTHORIZED'],
      ['a customer', 403, 'FORBIDDEN'],
      ['a warehouse worker', 403, 'FORBIDDEN'],
    ])('closes the admin routes to %s', async (who, status, code) => {
      const api =
        who === 'an anonymous visitor'
          ? anonymousApi(ctx)
          : who === 'a customer'
            ? customer.api
            : warehouse.api
      expectError(await api.get('/admin/catalog/categories'), status, code)
      expectError(await api.post('/admin/catalog/brands', { slug: 'x', name: 'x' }), status, code)
    })

    it('lets editors and admins in', async () => {
      expect((await editor.api.get('/admin/catalog/brands')).statusCode).toBe(200)
      expect((await admin.api.get('/admin/catalog/brands')).statusCode).toBe(200)
    })

    it('requires the CSRF token on writes', async () => {
      const res = await editor.api
        .withoutCsrf()
        .post('/admin/catalog/brands', { slug: `b-${uid()}`, name: 'x' })
      expectError(res, 403, 'SESSION_CSRF_INVALID')
    })
  })

  describe('categories', () => {
    it('creates, reads and lists a category', async () => {
      const created = await category({ position: 3 })
      const anon = anonymousApi(ctx)
      const detail = await anon.get(`/categories/${created.slug}`)
      expectOk(detail, 200, 'CATALOG_CATEGORY_SUCCESS')
      expect(detail.json().data).toMatchObject({ id: created.id, name: 'ترمز', position: 3 })
      expect(detail.json().data.imageUrl).toBeNull()
      const list = await anon.get('/categories')
      expectOk(list, 200, 'CATALOG_CATEGORY_LIST_SUCCESS')
      expect(list.json().data.items.some((c: { id: string }) => c.id === created.id)).toBe(true)
    })

    it('answers a Persian slug', async () => {
      const slug = `لنت-ترمز-${uid()}`
      await category({ slug })
      expect(
        (await anonymousApi(ctx).get(`/categories/${encodeURIComponent(slug)}`)).statusCode,
      ).toBe(200)
    })

    it('rejects a duplicate slug', async () => {
      const first = await category()
      expectError(
        await editor.api.post('/admin/catalog/categories', { slug: first.slug, name: 'x' }),
        409,
        'DUPLICATE_ENTRY',
      )
    })

    it('hides inactive categories and their children from the public', async () => {
      const parent = await category()
      const child = await category({ parentId: parent.id })
      await editor.api.patch(`/admin/catalog/categories/${parent.id}`, { isActive: false })
      const anon = anonymousApi(ctx)
      expectError(await anon.get(`/categories/${parent.slug}`), 404, 'CATALOG_CATEGORY_NOT_FOUND')
      expectError(await anon.get(`/categories/${child.slug}`), 404, 'CATALOG_CATEGORY_NOT_FOUND')
      const ids = (await anon.get('/categories')).json().data.items.map((c: { id: string }) => c.id)
      expect(ids).not.toContain(parent.id)
      expect(ids).not.toContain(child.id)
      const adminIds = (await editor.api.get('/admin/catalog/categories'))
        .json()
        .data.items.map((c: { id: string }) => c.id)
      expect(adminIds).toEqual(expect.arrayContaining([parent.id, child.id]))
    })

    it('shows the children of a category', async () => {
      const parent = await category()
      const child = await category({ parentId: parent.id })
      const detail = (await anonymousApi(ctx).get(`/categories/${parent.slug}`)).json().data
      expect(detail.children.map((c: { id: string }) => c.id)).toEqual([child.id])
    })

    it('keeps the tree at two levels', async () => {
      const parent = await category()
      const child = await category({ parentId: parent.id })
      const grandchild = await editor.api.post('/admin/catalog/categories', {
        slug: `g-${uid()}`,
        name: 'x',
        parentId: child.id,
      })
      expectError(grandchild, 409, 'CATALOG_INVALID_PARENT')
      expectError(
        await editor.api.patch(`/admin/catalog/categories/${parent.id}`, { parentId: parent.id }),
        409,
        'CATALOG_INVALID_PARENT',
      )
      expectError(
        await editor.api.patch(`/admin/catalog/categories/${parent.id}`, { parentId: child.id }),
        409,
        'CATALOG_INVALID_PARENT',
      )
      const orphan = await editor.api.post('/admin/catalog/categories', {
        slug: `o-${uid()}`,
        name: 'x',
        parentId: randomId(),
      })
      expectError(orphan, 409, 'CATALOG_INVALID_PARENT')
    })

    it('refuses to delete a category that still has children, then deletes an empty one', async () => {
      const parent = await category()
      const child = await category({ parentId: parent.id })
      expectError(
        await editor.api.delete(`/admin/catalog/categories/${parent.id}`),
        409,
        'FOREIGN_KEY_CONFLICT',
      )
      expectOk(
        await editor.api.delete(`/admin/catalog/categories/${child.id}`),
        200,
        'CATALOG_CATEGORY_DELETE_SUCCESS',
      )
      expect((await editor.api.delete(`/admin/catalog/categories/${parent.id}`)).statusCode).toBe(
        200,
      )
      expectError(
        await editor.api.delete(`/admin/catalog/categories/${parent.id}`),
        404,
        'CATALOG_CATEGORY_NOT_FOUND',
      )
    })

    it.each([
      ['an invalid slug', { slug: 'Has Spaces', name: 'x' }],
      ['a missing name', { slug: 'abc' }],
      ['an unknown field', { slug: 'abc', name: 'x', color: 'red' }],
      ['a negative position', { slug: 'abc', name: 'x', position: -1 }],
    ])('rejects %s', async (_label, body) =>
      expectValidationError(await editor.api.post('/admin/catalog/categories', body)),
    )

    it('rejects an empty update', async () => {
      const created = await category()
      expectValidationError(await editor.api.patch(`/admin/catalog/categories/${created.id}`, {}))
    })
  })

  describe('images', () => {
    const presign = (api: TestSession['api'], path: string, body: object) =>
      api.post(`/admin/catalog/${path}/image/presign`, body)

    it('uploads and attaches a category image, replacing the old one', async () => {
      const created = await category()
      const signed = await presign(editor.api, `categories/${created.id}`, {
        contentType: 'image/jpeg',
        sizeBytes: JPEG.length,
      })
      expectOk(signed, 200, 'CATALOG_IMAGE_PRESIGN_SUCCESS')
      const first = signed.json().data
      expect(first.method).toBe('PUT')
      expect(first.key).toMatch(new RegExp(`^categories/${created.id}/[0-9a-f-]{36}\\.jpg$`))
      storage.put(first.key, JPEG)
      const attached = await editor.api.post(
        `/admin/catalog/categories/${created.id}/image/attach`,
        { key: first.key },
      )
      expectOk(attached, 200, 'CATALOG_IMAGE_ATTACH_SUCCESS')
      expect(attached.json().data.imageUrl).toContain(first.key)
      expect(
        (await anonymousApi(ctx).get(`/categories/${created.slug}`)).json().data.imageUrl,
      ).toContain(first.key)
      const second = (
        await presign(editor.api, `categories/${created.id}`, {
          contentType: 'image/jpeg',
          sizeBytes: JPEG.length,
        })
      ).json().data
      storage.put(second.key, JPEG)
      await editor.api.post(`/admin/catalog/categories/${created.id}/image/attach`, {
        key: second.key,
      })
      expect(storage.has(first.key)).toBe(false)
      expect(storage.has(second.key)).toBe(true)
    })

    it('works the same for a brand', async () => {
      const created = await brand()
      const signed = (
        await presign(editor.api, `brands/${created.id}`, {
          contentType: 'image/jpeg',
          sizeBytes: JPEG.length,
        })
      ).json().data
      storage.put(signed.key, JPEG)
      const attached = await editor.api.post(`/admin/catalog/brands/${created.id}/image/attach`, {
        key: signed.key,
      })
      expect(attached.statusCode).toBe(200)
      const list = (await anonymousApi(ctx).get('/brands')).json().data.items
      expect(list.find((b: { id: string }) => b.id === created.id).imageUrl).toContain(signed.key)
    })

    it.each([
      ['a content type that is not an image', { contentType: 'text/html', sizeBytes: 10 }],
      ['an image that is too large', { contentType: 'image/png', sizeBytes: 50_000_000 }],
      ['a size of zero', { contentType: 'image/png', sizeBytes: 0 }],
    ])('refuses to presign %s', async (_label, body) => {
      const created = await category()
      expect((await presign(editor.api, `categories/${created.id}`, body)).statusCode).toBe(400)
    })

    it('refuses a file whose content is not the declared image, and deletes it', async () => {
      const created = await category()
      const signed = (
        await presign(editor.api, `categories/${created.id}`, {
          contentType: 'image/jpeg',
          sizeBytes: TEXT.length,
        })
      ).json().data
      storage.put(signed.key, TEXT)
      expectError(
        await editor.api.post(`/admin/catalog/categories/${created.id}/image/attach`, {
          key: signed.key,
        }),
        400,
        'CATALOG_INVALID_IMAGE',
      )
      expect(storage.has(signed.key)).toBe(false)
    })

    it('refuses a key that was never uploaded or belongs to another record', async () => {
      const one = await category()
      const other = await category()
      const signed = (
        await presign(editor.api, `categories/${other.id}`, {
          contentType: 'image/jpeg',
          sizeBytes: JPEG.length,
        })
      ).json().data
      storage.put(signed.key, JPEG)
      expectError(
        await editor.api.post(`/admin/catalog/categories/${other.id}/image/attach`, {
          key: `categories/${other.id}/${randomId()}.jpg`,
        }),
        400,
        'CATALOG_INVALID_IMAGE',
      )
      expectError(
        await editor.api.post(`/admin/catalog/categories/${one.id}/image/attach`, {
          key: signed.key,
        }),
        400,
        'CATALOG_INVALID_IMAGE',
      )
    })

    it('removes the image file when its category is deleted', async () => {
      const created = await category()
      const signed = (
        await presign(editor.api, `categories/${created.id}`, {
          contentType: 'image/jpeg',
          sizeBytes: JPEG.length,
        })
      ).json().data
      storage.put(signed.key, JPEG)
      await editor.api.post(`/admin/catalog/categories/${created.id}/image/attach`, {
        key: signed.key,
      })
      await editor.api.delete(`/admin/catalog/categories/${created.id}`)
      expect(storage.has(signed.key)).toBe(false)
    })
  })

  describe('brands and vehicle models', () => {
    it('lists brands and reads one by slug', async () => {
      const created = await brand({ position: 1 })
      const anon = anonymousApi(ctx)
      expectOk(await anon.get(`/brands/${created.slug}`), 200, 'CATALOG_BRAND_SUCCESS')
      const list = await anon.get('/brands')
      expectOk(list, 200, 'CATALOG_BRAND_LIST_SUCCESS')
      expect(list.json().data.items.some((b: { id: string }) => b.id === created.id)).toBe(true)
    })

    it('hides an inactive brand and its models', async () => {
      const created = await brand()
      await editor.api.patch(`/admin/catalog/brands/${created.id}`, { isActive: false })
      const anon = anonymousApi(ctx)
      expectError(await anon.get(`/brands/${created.slug}`), 404, 'CATALOG_BRAND_NOT_FOUND')
      expectError(await anon.get(`/brands/${created.id}/models`), 404, 'CATALOG_BRAND_NOT_FOUND')
      expect(
        (await editor.api.get(`/admin/catalog/vehicle-models?brandId=${created.id}`)).statusCode,
      ).toBe(200)
    })

    it('manages the models of a brand with Jalali year ranges', async () => {
      const parent = await brand()
      const slug = `pride-${uid()}`
      const created = await editor.api.post('/admin/catalog/vehicle-models', {
        brandId: parent.id,
        slug,
        name: 'پراید ۱۱۱',
        yearFrom: 1380,
        yearTo: 1395,
      })
      expectOk(created, 201, 'CATALOG_MODEL_CREATE_SUCCESS')
      const model = created.json().data
      expect(model).toMatchObject({ brandId: parent.id, yearFrom: 1380, yearTo: 1395 })
      const open = await editor.api.post('/admin/catalog/vehicle-models', {
        brandId: parent.id,
        slug: `open-${uid()}`,
        name: 'x',
        yearFrom: 1390,
      })
      expect(open.json().data.yearTo).toBeNull()
      const list = await anonymousApi(ctx).get(`/brands/${parent.id}/models`)
      expectOk(list, 200, 'CATALOG_MODEL_LIST_SUCCESS')
      expect(list.json().data.items).toHaveLength(2)
      const updated = await editor.api.patch(`/admin/catalog/vehicle-models/${model.id}`, {
        yearTo: null,
      })
      expect(updated.json().data.yearTo).toBeNull()
      expectOk(
        await editor.api.delete(`/admin/catalog/vehicle-models/${model.id}`),
        200,
        'CATALOG_MODEL_DELETE_SUCCESS',
      )
      expectError(
        await editor.api.delete(`/admin/catalog/vehicle-models/${model.id}`),
        404,
        'CATALOG_MODEL_NOT_FOUND',
      )
    })

    it('rejects an end year before the start year, on create and on update', async () => {
      const parent = await brand()
      expectError(
        await editor.api.post('/admin/catalog/vehicle-models', {
          brandId: parent.id,
          slug: `m-${uid()}`,
          name: 'x',
          yearFrom: 1390,
          yearTo: 1380,
        }),
        400,
        'CATALOG_INVALID_YEAR_RANGE',
      )
      const created = await editor.api.post('/admin/catalog/vehicle-models', {
        brandId: parent.id,
        slug: `m-${uid()}`,
        name: 'x',
        yearFrom: 1390,
        yearTo: 1395,
      })
      expectError(
        await editor.api.patch(`/admin/catalog/vehicle-models/${created.json().data.id}`, {
          yearFrom: 1400,
        }),
        400,
        'CATALOG_INVALID_YEAR_RANGE',
      )
    })

    it.each([
      ['a year outside the Jalali range', { yearFrom: 1999 }],
      ['a year that is not an integer', { yearFrom: 1390.5 }],
    ])('rejects %s', async (_label, extra) => {
      const parent = await brand()
      expectValidationError(
        await editor.api.post('/admin/catalog/vehicle-models', {
          brandId: parent.id,
          slug: `m-${uid()}`,
          name: 'x',
          ...extra,
        }),
      )
    })

    it('needs an existing brand and keeps slugs unique per brand', async () => {
      expectError(
        await editor.api.post('/admin/catalog/vehicle-models', {
          brandId: randomId(),
          slug: 'x',
          name: 'x',
          yearFrom: 1390,
        }),
        404,
        'CATALOG_BRAND_NOT_FOUND',
      )
      const one = await brand()
      const two = await brand()
      const body = { slug: 'shared', name: 'x', yearFrom: 1390 }
      expect(
        (await editor.api.post('/admin/catalog/vehicle-models', { ...body, brandId: one.id }))
          .statusCode,
      ).toBe(201)
      expect(
        (await editor.api.post('/admin/catalog/vehicle-models', { ...body, brandId: two.id }))
          .statusCode,
      ).toBe(201)
      expectError(
        await editor.api.post('/admin/catalog/vehicle-models', { ...body, brandId: one.id }),
        409,
        'DUPLICATE_ENTRY',
      )
    })

    it('refuses to delete a brand that still has models', async () => {
      const parent = await brand()
      const model = (
        await editor.api.post('/admin/catalog/vehicle-models', {
          brandId: parent.id,
          slug: `m-${uid()}`,
          name: 'x',
          yearFrom: 1390,
        })
      ).json().data
      expectError(
        await editor.api.delete(`/admin/catalog/brands/${parent.id}`),
        409,
        'FOREIGN_KEY_CONFLICT',
      )
      await editor.api.delete(`/admin/catalog/vehicle-models/${model.id}`)
      expect((await editor.api.delete(`/admin/catalog/brands/${parent.id}`)).statusCode).toBe(200)
    })

    it('requires brandId when listing models in the admin panel', async () => {
      expectValidationError(await editor.api.get('/admin/catalog/vehicle-models'))
    })
  })
})
