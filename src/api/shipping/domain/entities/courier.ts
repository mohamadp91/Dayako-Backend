import { randomUUID } from 'node:crypto'

import type { CourierProps } from '../value-objects'

export interface CourierInput {
  name: string
  trackingUrlTemplate?: string | null
  isActive?: boolean
}

export class Courier {
  private constructor(private readonly props: CourierProps) {}
  static create(input: CourierInput, now = new Date()): Courier {
    return new Courier({
      id: randomUUID(),
      name: input.name,
      trackingUrlTemplate: input.trackingUrlTemplate ?? null,
      isActive: input.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    })
  }
  static restore(props: CourierProps): Courier {
    return new Courier({ ...props })
  }
  toProps(): CourierProps {
    return { ...this.props }
  }
  get id(): string {
    return this.props.id
  }
  get isActive(): boolean {
    return this.props.isActive
  }
  update(patch: Partial<CourierInput>, now: Date): void {
    Object.assign(this.props, patch, { updatedAt: now })
  }
}
