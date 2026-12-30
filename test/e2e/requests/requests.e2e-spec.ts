import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'

import {
  anonymousApi,
  createUserSession,
  expectError,
  expectOk,
  expectValidationError,
  type TestSession,
} from '../../util/test.util'
import { type TestContext, testContextE2e } from '../test-context.e2e'

describe('Requests: part requests (e2e)', () => {
  let ctx: TestContext
  let customer: TestSession
  let support: TestSession
  let editor: TestSession
  beforeAll(async () => {
    ctx = await testContextE2e()
    customer = await createUserSession(ctx)
    support = await createUserSession(ctx, 'support')
    editor = await createUserSession(ctx, 'editor')
  })
  afterAll(async () => {
    await ctx.app.close()
  })

  it('lets a signed-in customer ask and exchange public and private replies', async () => {
    expectError(await anonymousApi(ctx).get('/me/requests'), 401, 'SESSION_UNAUTHORIZED')
    const created = await customer.api.post('/me/requests', {
      title: 'کاسه نمد چرخ جلو',
      description: 'برای پراید مدل ۱۳۹۰ لازم دارم.',
      quantity: 2,
    })
    expectOk(created, 201, 'REQUESTS_SUBMIT_SUCCESS')
    const request = created.json().data
    expect(request).toMatchObject({ status: 'open', quantity: 2, replies: [] })
    expect(request.code).toMatch(/^RQ-\d+$/)

    expectOk(
      await support.api.post(`/admin/requests/${request.id}/replies`, {
        body: 'در حال بررسی هستیم.',
      }),
      201,
      'REQUESTS_ADMIN_REPLY_SUCCESS',
    )
    const staffNote = await support.api.post(`/admin/requests/${request.id}/replies`, {
      body: 'پیگیری تأمین‌کننده',
      internal: true,
    })
    expectOk(staffNote, 201, 'REQUESTS_ADMIN_REPLY_SUCCESS')
    const mine = await customer.api.get(`/me/requests/${request.id}`)
    expectOk(mine, 200, 'REQUESTS_SUCCESS')
    expect(mine.json().data).toMatchObject({
      status: 'in_progress',
      replies: [{ from: 'shop', body: 'در حال بررسی هستیم.' }],
    })
    expect(JSON.stringify(mine.json().data)).not.toContain('پیگیری تأمین‌کننده')
    expectOk(await customer.api.get(`/me/requests/${request.id}`), 200, 'REQUESTS_SUCCESS')
    expectOk(await editor.api.get(`/admin/requests/${request.id}`), 200, 'REQUESTS_ADMIN_SUCCESS')
  })

  it('takes text only: photos are refused and there is no upload address', async () => {
    expectValidationError(
      await customer.api.post('/me/requests', {
        title: 'کاسه نمد چرخ جلو',
        description: 'برای پراید مدل ۱۳۹۰ لازم دارم.',
        photoKeys: [],
      }),
    )
    const presign = await customer.api.post('/me/requests/photos/presign', {
      contentType: 'image/jpeg',
      sizeBytes: 10,
    })
    expect(presign.statusCode).toBe(404)
    expect(
      (
        await customer.api.post('/me/requests', {
          title: 'کاسه نمد چرخ جلو',
          description: 'برای پراید مدل ۱۳۹۰ لازم دارم.',
        })
      ).statusCode,
    ).toBe(201)
  })
})
