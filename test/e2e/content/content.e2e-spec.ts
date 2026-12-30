import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import {
  anonymousApi,
  createUserSession,
  expectOk,
  type TestSession,
  uid,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

describe('Content: public and admin flows (e2e)', () => {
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

  it('publishes a FAQ block and a static page', async () => {
    const block = await editor.api.post('/admin/content/blocks', {
      kind: 'faq',
      title: 'چطور سفارش بدهم؟',
      body: 'از سبد خرید',
    })
    expectOk(block, 201, 'CONTENT_BLOCK_CREATE_SUCCESS')
    expect((await anonymousApi(ctx).get('/content/faq')).json().data.items).toContainEqual({
      id: block.json().data.id,
      question: 'چطور سفارش بدهم؟',
      answer: 'از سبد خرید',
    })

    const slug = `about-${uid()}`
    const page = await editor.api.post('/admin/content/pages', {
      slug,
      title: 'درباره ما',
      body: 'متن صفحه',
      isPublished: true,
    })
    expectOk(page, 201, 'CONTENT_PAGE_CREATE_SUCCESS')
    expect((await anonymousApi(ctx).get(`/pages/${slug}`)).json().data).toMatchObject({
      slug,
      title: 'درباره ما',
      body: 'متن صفحه',
    })
  })

  it('accepts a return contact message and exposes it to support', async () => {
    const submitted = await anonymousApi(ctx).post('/contact', {
      name: 'مشتری',
      mobile: '09121234567',
      topic: 'return',
      orderCode: 'DK-24081',
      message: 'درخواست پیگیری مرجوعی سفارش',
    })
    expectOk(submitted, 201, 'CONTENT_CONTACT_SUCCESS')
    const list = await support.api.get('/admin/content/messages?topic=return&q=DK-24081')
    expect(list.json().data.items[0]).toMatchObject({
      topic: 'return',
      orderCode: 'DK-24081',
      status: 'new',
    })
  })
})
