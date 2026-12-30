import { randomUUID } from 'node:crypto'

import type { MessageProps, MessageStatus, MessageTopic } from '../value-objects'

export interface NewMessage {
  name: string
  mobile?: string | null
  email?: string | null
  topic: MessageTopic
  orderCode?: string | null
  message: string
}
export class ContactMessage {
  private constructor(private readonly props: MessageProps) {}
  static create(input: NewMessage, now = new Date()): ContactMessage {
    return new ContactMessage({
      id: randomUUID(),
      name: input.name,
      mobile: input.mobile ?? null,
      email: input.email ?? null,
      topic: input.topic,
      orderCode: input.orderCode ?? null,
      message: input.message,
      status: 'new',
      adminNote: null,
      handledBy: null,
      handledAt: null,
      createdAt: now,
      updatedAt: now,
    })
  }
  static restore(props: MessageProps): ContactMessage {
    return new ContactMessage({ ...props })
  }
  toProps(): MessageProps {
    return { ...this.props }
  }
  get id(): string {
    return this.props.id
  }
  handle(
    change: { status?: MessageStatus; adminNote?: string | null },
    actorId: string,
    now: Date,
  ): void {
    if (change.status !== undefined) this.props.status = change.status
    if (change.adminNote !== undefined) this.props.adminNote = change.adminNote
    this.props.handledBy = actorId
    this.props.handledAt = now
    this.props.updatedAt = now
  }
}
