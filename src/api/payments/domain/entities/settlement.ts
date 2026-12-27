import { randomUUID } from 'node:crypto'

import { type SettlementOrder, type SettlementProps, totalsOf } from '../value-objects'
export interface NewSettlement {
  fromAt: Date
  toAt: Date
  orders: SettlementOrder[]
  note: string | null
  createdBy: string
}
export class Settlement {
  private constructor(private readonly props: SettlementProps) {}
  static create(input: NewSettlement, now = new Date()) {
    return new Settlement({
      id: randomUUID(),
      number: 0,
      fromAt: input.fromAt,
      toAt: input.toAt,
      ...totalsOf(input.orders),
      note: input.note,
      paidAt: null,
      payoutReference: null,
      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,
    })
  }
  static restore(props: SettlementProps) {
    return new Settlement({ ...props })
  }
  toProps() {
    return { ...this.props }
  }
  get id() {
    return this.props.id
  }
  get isPaid() {
    return this.props.paidAt !== null
  }
}
