import { randomUUID } from 'node:crypto'

import type { TransactionProps } from '../value-objects'
export interface NewTransaction {
  orderId: string
  userId: string
  amount: number
  gateway: string
  authority: string
  redirectUrl: string
}
const MINUTE = 60_000
export class PaymentTransaction {
  private constructor(private readonly props: TransactionProps) {}
  static create(input: NewTransaction, now = new Date()): PaymentTransaction {
    return new PaymentTransaction({
      ...input,
      id: randomUUID(),
      status: 'pending',
      refId: null,
      cardPan: null,
      failReason: null,
      refundRequired: false,
      refundedAt: null,
      refundNote: null,
      verifiedAt: null,
      createdAt: now,
      updatedAt: now,
    })
  }
  static restore(props: TransactionProps) {
    return new PaymentTransaction({ ...props })
  }
  toProps() {
    return { ...this.props }
  }
  get id() {
    return this.props.id
  }
  get orderId() {
    return this.props.orderId
  }
  get userId() {
    return this.props.userId
  }
  get amount() {
    return this.props.amount
  }
  get authority() {
    return this.props.authority
  }
  get redirectUrl() {
    return this.props.redirectUrl
  }
  get status() {
    return this.props.status
  }
  get refundRequired() {
    return this.props.refundRequired
  }
  get createdAt() {
    return this.props.createdAt
  }
  isFresh(now: Date, minutes: number) {
    return this.props.createdAt.getTime() >= now.getTime() - minutes * MINUTE
  }
  markPaid(now: Date, receipt: { refId: string; cardPan: string | null }) {
    if (this.props.status === 'paid') return
    Object.assign(this.props, {
      status: 'paid',
      refId: receipt.refId,
      cardPan: receipt.cardPan,
      failReason: null,
      verifiedAt: now,
      updatedAt: now,
    })
  }
  markFailed(now: Date, reason: string) {
    if (this.props.status === 'pending')
      Object.assign(this.props, { status: 'failed', failReason: reason, updatedAt: now })
  }
  flagRefund(now: Date) {
    if (!this.props.refundRequired)
      Object.assign(this.props, { refundRequired: true, updatedAt: now })
  }
  markRefunded(now: Date, note: string) {
    if (!this.props.refundRequired || this.props.refundedAt) return false
    Object.assign(this.props, { refundedAt: now, refundNote: note, updatedAt: now })
    return true
  }
}
