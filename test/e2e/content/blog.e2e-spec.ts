import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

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

describe('Content: blog (e2e)', () => {
  let ctx: TestContext
  let editor: TestSession
  let support: TestSession

  beforeAll(async () => {
    ctx = await testContextE2e()
    editor = await createUserSession(ctx, 'editor')
    support = await createUserSession(ctx, 'support')
  })

  afterAll(async () => {
    await ctx.app.close()
  })

  it('restricts admin routes to editors and exposes only published posts', async () => {
    expectError(await anonymousApi(ctx).get('/admin/blog/posts'), 401, 'SESSION_UNAUTHORIZED')
    expectError(await support.api.get('/admin/blog/posts'), 403, 'FORBIDDEN')

    const slug = `post-${uid()}`
    const created = await editor.api.post('/admin/blog/posts', {
      slug,
      title: 'راهنمای خرید',
      body: 'این متن یک راهنمای کوتاه است.',
    })
    expectOk(created, 201, 'CONTENT_POST_CREATE_SUCCESS')
    const post = created.json().data
    expect(post).toMatchObject({ status: 'draft', slug })
    expectError(await anonymousApi(ctx).get(`/blog/posts/${slug}`), 404, 'CONTENT_POST_NOT_FOUND')

    expectOk(
      await editor.api.post(`/admin/blog/posts/${post.id}/publish`),
      200,
      'CONTENT_POST_PUBLISH_SUCCESS',
    )
    const publicPost = await anonymousApi(ctx).get(`/blog/posts/${slug}`)
    expectOk(publicPost, 200, 'CONTENT_POST_SUCCESS')
    expect(publicPost.json().data.body).toBe('این متن یک راهنمای کوتاه است.')
    expect(publicPost.json().data.authorId).toBeUndefined()

    expectValidationError(
      await editor.api.patch(`/admin/blog/posts/${post.id}`, { slug: 'changed' }),
    )
    await editor.api.delete(`/admin/blog/posts/${post.id}`)
    expectError(
      await editor.api.get(`/admin/blog/posts/${randomId()}`),
      404,
      'CONTENT_POST_NOT_FOUND',
    )
  })

  it('lists active categories and refuses deleting a category with a post', async () => {
    const category = await editor.api.post('/admin/blog/categories', {
      slug: `cat-${uid()}`,
      name: 'نگهداری',
    })
    expectOk(category, 201, 'CONTENT_POST_CATEGORY_CREATE_SUCCESS')
    const { id, slug } = category.json().data
    const post = await editor.api.post('/admin/blog/posts', {
      slug: `post-${uid()}`,
      title: 'نگهداری خودرو',
      body: 'راهنمای نگهداری.',
      categoryId: id,
    })
    expectOk(post, 201, 'CONTENT_POST_CREATE_SUCCESS')
    expectError(
      await editor.api.delete(`/admin/blog/categories/${id}`),
      409,
      'FOREIGN_KEY_CONFLICT',
    )
    await editor.api.post(`/admin/blog/posts/${post.json().data.id}/publish`)
    const list = await anonymousApi(ctx).get(`/blog/posts?category=${slug}`)
    expect(list.json().data.total).toBe(1)
    await editor.api.delete(`/admin/blog/posts/${post.json().data.id}`)
    await editor.api.delete(`/admin/blog/categories/${id}`)
  })
})
