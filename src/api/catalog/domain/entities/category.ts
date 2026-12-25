import { randomUUID } from 'node:crypto'

import type { CategoryProps } from '../value-objects'

export interface CategoryInput {
  slug: string
  name: string
  parentId?: string | null
  position?: number
  isActive?: boolean
}

export class Category {
  private constructor(private readonly props: CategoryProps) {}

  static create(input: CategoryInput, now: Date = new Date()): Category {
    return new Category({
      id: randomUUID(),
      slug: input.slug,
      name: input.name,
      parentId: input.parentId ?? null,
      imageKey: null,
      position: input.position ?? 0,
      isActive: input.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    })
  }

  static restore(props: CategoryProps): Category {
    return new Category({ ...props })
  }

  toProps(): CategoryProps {
    return { ...this.props }
  }

  get id(): string {
    return this.props.id
  }

  get parentId(): string | null {
    return this.props.parentId
  }

  get isActive(): boolean {
    return this.props.isActive
  }

  get imageKey(): string | null {
    return this.props.imageKey
  }

  update(patch: Partial<CategoryInput>, now: Date): void {
    Object.assign(this.props, patch, { updatedAt: now })
  }

  setImage(key: string, now: Date): void {
    this.props.imageKey = key
    this.props.updatedAt = now
  }
}
