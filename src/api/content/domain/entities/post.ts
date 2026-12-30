import { randomUUID } from 'node:crypto'

import { InvalidPostError } from '../errors'
import type { PostProps } from '../value-objects'
export interface PostInput {
  slug: string
  title: string
  excerpt?: string | null
  body: string
  metaDescription?: string | null
  coverImageKey?: string | null
  categoryId?: string | null
  authorId: string
}
export type PostPatch = Partial<Omit<PostInput, 'slug' | 'authorId'>>
const filled = (value: string): boolean => value.trim().length > 0
function assertValid(post: Pick<PostProps, 'title' | 'body'>): void {
  if (!filled(post.title) || !filled(post.body)) throw new InvalidPostError()
}
export class Post {
  private constructor(private readonly props: PostProps) {}
  static create(input: PostInput, now = new Date()): Post {
    assertValid(input)
    return new Post({
      id: randomUUID(),
      slug: input.slug,
      title: input.title,
      excerpt: input.excerpt ?? null,
      body: input.body,
      metaDescription: input.metaDescription ?? null,
      coverImageKey: input.coverImageKey ?? null,
      categoryId: input.categoryId ?? null,
      status: 'draft',
      publishedAt: null,
      authorId: input.authorId,
      createdAt: now,
      updatedAt: now,
    })
  }
  static restore(props: PostProps): Post {
    return new Post({ ...props })
  }
  toProps(): PostProps {
    return { ...this.props }
  }
  get id(): string {
    return this.props.id
  }
  get coverImageKey(): string | null {
    return this.props.coverImageKey
  }
  update(patch: PostPatch, now: Date): void {
    const next = { ...this.props, ...patch, updatedAt: now }
    assertValid(next)
    Object.assign(this.props, next)
  }
  publish(now: Date): void {
    this.props.status = 'published'
    this.props.publishedAt ??= now
    this.props.updatedAt = now
  }
  unpublish(now: Date): void {
    this.props.status = 'draft'
    this.props.updatedAt = now
  }
}
