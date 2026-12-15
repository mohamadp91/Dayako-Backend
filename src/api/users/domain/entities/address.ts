import { randomUUID } from 'node:crypto'

import type { AddressProps } from '../value-objects'

export type AddressInput = Omit<AddressProps, 'id' | 'userId' | 'createdAt' | 'updatedAt'>

const LIMITS = { title: 30, recipientName: 80, province: 40, city: 40, addressLine: 300 } as const

export class Address {
  private constructor(private readonly props: AddressProps) {}

  static create(input: AddressInput, userId: string, now: Date = new Date()): Address {
    return new Address({
      id: randomUUID(),
      userId,
      ...Address.clip(input),
      createdAt: now,
      updatedAt: now,
    })
  }

  static restore(props: AddressProps): Address {
    return new Address({ ...props })
  }

  private static clip(input: AddressInput): AddressInput {
    return {
      ...input,
      title: input.title.slice(0, LIMITS.title),
      recipientName: input.recipientName.slice(0, LIMITS.recipientName),
      province: input.province.slice(0, LIMITS.province),
      city: input.city.slice(0, LIMITS.city),
      addressLine: input.addressLine.slice(0, LIMITS.addressLine),
    }
  }

  toProps(): AddressProps {
    return { ...this.props }
  }

  get id(): string {
    return this.props.id
  }

  get userId(): string {
    return this.props.userId
  }

  update(patch: Partial<AddressInput>, now: Date): void {
    const current: AddressInput = {
      title: this.props.title,
      recipientName: this.props.recipientName,
      recipientMobile: this.props.recipientMobile,
      province: this.props.province,
      city: this.props.city,
      addressLine: this.props.addressLine,
      postalCode: this.props.postalCode,
      isDefault: this.props.isDefault,
    }
    Object.assign(this.props, Address.clip({ ...current, ...patch }), { updatedAt: now })
  }
}
