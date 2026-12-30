import { randomUUID } from 'node:crypto'

import { InvalidRequestTransitionError } from '../errors'
import {
  isClosed,
  type PartRequestProps,
  type RequestStatus,
  type StaffStatus,
} from '../value-objects'

export interface NewPartRequest {
  userId: string
  title: string
  description: string
  partNumber?: string | null
  vehicle?: string | null
  quantity?: number
}
export class PartRequest {
  private constructor(private readonly props: PartRequestProps) {}
  static create(input: NewPartRequest, now = new Date()): PartRequest {
    return new PartRequest({
      id: randomUUID(),
      number: 0,
      userId: input.userId,
      title: input.title,
      description: input.description,
      partNumber: input.partNumber ?? null,
      vehicle: input.vehicle ?? null,
      quantity: input.quantity ?? 1,
      status: 'open',
      awaitingStaff: true,
      productId: null,
      lastActivityAt: now,
      createdAt: now,
      updatedAt: now,
    })
  }
  static restore(props: PartRequestProps): PartRequest {
    return new PartRequest({ ...props })
  }
  toProps(): PartRequestProps {
    return { ...this.props }
  }
  get id(): string {
    return this.props.id
  }
  get userId(): string {
    return this.props.userId
  }
  get status(): RequestStatus {
    return this.props.status
  }
  get productId(): string | null {
    return this.props.productId
  }
  get isClosed(): boolean {
    return isClosed(this.props.status)
  }
  onCustomerReply(now: Date): void {
    this.props.awaitingStaff = true
    this.touch(now)
  }
  onStaffReply(now: Date): void {
    this.props.awaitingStaff = false
    if (this.props.status === 'open') this.props.status = 'in_progress'
    this.touch(now)
  }
  setStatus(status: StaffStatus, now: Date): void {
    this.props.status = status
    if (status === 'fulfilled' || status === 'declined') this.props.awaitingStaff = false
    this.touch(now)
  }
  cancel(now: Date): void {
    if (this.isClosed) throw new InvalidRequestTransitionError()
    this.props.status = 'cancelled'
    this.props.awaitingStaff = false
    this.touch(now)
  }
  linkProduct(productId: string, now: Date): void {
    this.props.productId = productId
    if (this.props.status === 'open') this.props.status = 'in_progress'
    this.touch(now)
  }
  private touch(now: Date): void {
    this.props.lastActivityAt = now
    this.props.updatedAt = now
  }
}
