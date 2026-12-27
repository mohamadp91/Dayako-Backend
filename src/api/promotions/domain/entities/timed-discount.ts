import { randomUUID } from 'node:crypto'

import {
  DiscountNotCancellableError,
  DiscountNotEditableError,
  InvalidDiscountError,
} from '../errors'
import {
  MAX_DISCOUNT_PERCENT,
  MAX_DISCOUNT_PRODUCTS,
  type TimedDiscountProps,
} from '../value-objects'
export interface TimedDiscountInput {
  title: string
  percent: number
  productIds: string[]
  startsAt: Date
  endsAt: Date
  createdBy: string
}
export type TimedDiscountPatch = Partial<Omit<TimedDiscountInput, 'createdBy'>>
function assertValid(
  fields: Pick<TimedDiscountProps, 'percent' | 'productIds' | 'startsAt' | 'endsAt'>,
  now: Date,
) {
  const valid =
    Number.isInteger(fields.percent) &&
    fields.percent >= 1 &&
    fields.percent <= MAX_DISCOUNT_PERCENT &&
    fields.productIds.length >= 1 &&
    fields.productIds.length <= MAX_DISCOUNT_PRODUCTS &&
    new Set(fields.productIds).size === fields.productIds.length &&
    fields.endsAt > fields.startsAt &&
    fields.endsAt > now
  if (!valid) throw new InvalidDiscountError()
}
export class TimedDiscount {
  private constructor(private readonly props: TimedDiscountProps) {}
  static create(input: TimedDiscountInput, now = new Date()) {
    assertValid(input, now)
    return new TimedDiscount({
      id: randomUUID(),
      title: input.title,
      percent: input.percent,
      productIds: [...input.productIds],
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      state: 'scheduled',
      plan: [],
      appliedAt: null,
      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,
    })
  }
  static restore(props: TimedDiscountProps) {
    return new TimedDiscount({ ...props })
  }
  toProps() {
    return { ...this.props, productIds: [...this.props.productIds], plan: [...this.props.plan] }
  }
  get id() {
    return this.props.id
  }
  get state() {
    return this.props.state
  }
  update(patch: TimedDiscountPatch, now: Date) {
    if (this.props.state !== 'scheduled') throw new DiscountNotEditableError()
    const next = { ...this.props, ...patch }
    assertValid(next, now)
    Object.assign(this.props, patch, { updatedAt: now })
  }
  assertCancellable() {
    if (this.props.state !== 'scheduled' && this.props.state !== 'active')
      throw new DiscountNotCancellableError()
  }
  assertDeletable() {
    if (this.props.state === 'active') throw new DiscountNotEditableError()
  }
}
