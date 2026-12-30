import { randomUUID } from 'node:crypto'

import type { PostCategoryProps } from '../value-objects'
export interface PostCategoryInput {
  slug: string
  name: string
  position?: number
  isActive?: boolean
}
export type PostCategoryPatch = Partial<Omit<PostCategoryInput, 'slug'>>
export class PostCategory {
  private constructor(private readonly props: PostCategoryProps) {}
  static create(input: PostCategoryInput, now = new Date()): PostCategory {
    return new PostCategory({
      id: randomUUID(),
      slug: input.slug,
      name: input.name,
      position: input.position ?? 0,
      isActive: input.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    })
  }
  static restore(props: PostCategoryProps): PostCategory {
    return new PostCategory({ ...props })
  }
  toProps(): PostCategoryProps {
    return { ...this.props }
  }
  get id(): string {
    return this.props.id
  }
  get isActive(): boolean {
    return this.props.isActive
  }
  update(patch: PostCategoryPatch, now: Date): void {
    Object.assign(this.props, patch, { updatedAt: now })
  }
}
