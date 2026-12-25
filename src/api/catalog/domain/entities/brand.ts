import { randomUUID } from 'node:crypto'

import type { BrandProps } from '../value-objects'

export interface BrandInput {
  slug: string
  name: string
  position?: number
  isActive?: boolean
}

export class Brand {
  private constructor(private readonly props: BrandProps) {}

  static create(input: BrandInput, now: Date = new Date()): Brand {
    return new Brand({
      id: randomUUID(),
      slug: input.slug,
      name: input.name,
      imageKey: null,
      position: input.position ?? 0,
      isActive: input.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    })
  }

  static restore(props: BrandProps): Brand {
    return new Brand({ ...props })
  }

  toProps(): BrandProps {
    return { ...this.props }
  }

  get id(): string {
    return this.props.id
  }

  get isActive(): boolean {
    return this.props.isActive
  }

  get imageKey(): string | null {
    return this.props.imageKey
  }

  update(patch: Partial<BrandInput>, now: Date): void {
    Object.assign(this.props, patch, { updatedAt: now })
  }

  setImage(key: string, now: Date): void {
    this.props.imageKey = key
    this.props.updatedAt = now
  }
}
