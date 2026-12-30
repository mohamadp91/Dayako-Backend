import { describe, expect, it } from '@jest/globals'

import {
  InvalidRequestTransitionError,
  isClosed,
  PartRequest,
  requestCode,
} from '@api/requests/domain'

const NOW = new Date('2026-06-01T12:00:00Z')
const LATER = new Date('2026-06-02T12:00:00Z')
const base = { userId: 'u1', title: 'کاسه نمد چرخ', description: 'برای پراید ۱۳۹۰ لازم دارم.' }

describe('Requests: codes and states', () => {
  it('formats the customer-facing request code', () => {
    expect(requestCode(1001)).toBe('RQ-1001')
  })
  it.each([
    ['open', false],
    ['in_progress', false],
    ['fulfilled', true],
    ['declined', true],
    ['cancelled', true],
  ] as const)('%s closed state is %s', (status, closed) => {
    expect(isClosed(status)).toBe(closed)
  })
})

describe('Requests: PartRequest', () => {
  it('starts open and waiting for the team', () => {
    expect(PartRequest.create(base, NOW).toProps()).toMatchObject({
      status: 'open',
      awaitingStaff: true,
      quantity: 1,
      partNumber: null,
      vehicle: null,
      productId: null,
      lastActivityAt: NOW,
    })
  })
  it('moves queue ownership between customer and staff replies', () => {
    const request = PartRequest.create(base, NOW)
    request.onStaffReply(LATER)
    expect(request.toProps()).toMatchObject({ status: 'in_progress', awaitingStaff: false })
    request.onCustomerReply(new Date('2026-06-03T00:00:00Z'))
    expect(request.toProps()).toMatchObject({ status: 'in_progress', awaitingStaff: true })
  })
  it('closes on settlement and prevents customer cancellation after settlement', () => {
    const request = PartRequest.create(base, NOW)
    request.setStatus('fulfilled', LATER)
    expect(request.toProps()).toMatchObject({ status: 'fulfilled', awaitingStaff: false })
    expect(() => request.cancel(LATER)).toThrow(InvalidRequestTransitionError)
  })
  it('allows cancellation while open and links a product without settling', () => {
    const request = PartRequest.create(base, NOW)
    request.cancel(LATER)
    expect(request.status).toBe('cancelled')
    const another = PartRequest.create(base, NOW)
    another.linkProduct('prod-1', LATER)
    expect(another.toProps()).toMatchObject({ productId: 'prod-1', status: 'in_progress' })
  })
})
