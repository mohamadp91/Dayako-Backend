import { randomUUID } from 'node:crypto'

import { InvalidPageError } from '../errors'
import type { PageProps } from '../value-objects'

export interface PageInput {
  slug: string
  title: string
  body: string
  metaDescription?: string | null
  isPublished?: boolean
}
export type PagePatch = Partial<Omit<PageInput, 'slug'>>
const filled = (value: string): boolean => value.trim().length > 0
function assertValid(p: Pick<PageProps, 'title' | 'body'>): void {
  if (!filled(p.title) || !filled(p.body)) throw new InvalidPageError()
}
export class ContentPage {
  private constructor(private readonly props: PageProps) {}
  static create(input: PageInput, now = new Date()): ContentPage {
    assertValid(input)
    return new ContentPage({
      id: randomUUID(),
      slug: input.slug,
      title: input.title,
      body: input.body,
      metaDescription: input.metaDescription ?? null,
      isPublished: input.isPublished ?? false,
      createdAt: now,
      updatedAt: now,
    })
  }
  static restore(props: PageProps): ContentPage {
    return new ContentPage({ ...props })
  }
  toProps(): PageProps {
    return { ...this.props }
  }
  get id(): string {
    return this.props.id
  }
  update(patch: PagePatch, now: Date): void {
    const next = { ...this.props, ...patch, updatedAt: now }
    assertValid(next)
    Object.assign(this.props, next)
  }
}
