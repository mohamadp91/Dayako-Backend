import { randomUUID } from 'node:crypto'

import { InvalidReviewError, InvalidReviewTransitionError } from '../errors'
import { MAX_REVIEW_PHOTOS, type ReviewProps, shouldAutoPublish } from '../value-objects'

export interface NewReview {
  productId: string
  orderItemId: string
  orderId: string
  userId: string
  productName: string
  authorName: string | null
  rating: number
  title?: string | null
  body?: string | null
  photoKeys?: string[]
  autoPublish: boolean
}
export interface ReviewPatch {
  rating?: number
  title?: string | null
  body?: string | null
  photoKeys?: string[]
}
function assertValid(rating: number, photoKeys: string[]): void {
  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    photoKeys.length > MAX_REVIEW_PHOTOS ||
    new Set(photoKeys).size !== photoKeys.length
  )
    throw new InvalidReviewError()
}

export class Review {
  private constructor(private readonly props: ReviewProps) {}

  static create(input: NewReview, now = new Date()): Review {
    const photoKeys = input.photoKeys ?? []
    assertValid(input.rating, photoKeys)
    const published = shouldAutoPublish(input.rating, photoKeys.length, input.autoPublish)
    return new Review({
      id: randomUUID(),
      productId: input.productId,
      orderItemId: input.orderItemId,
      orderId: input.orderId,
      userId: input.userId,
      productName: input.productName,
      authorName: input.authorName,
      rating: input.rating,
      title: input.title ?? null,
      body: input.body ?? null,
      photoKeys,
      status: published ? 'published' : 'pending',
      moderationNote: null,
      moderatedBy: null,
      moderatedAt: null,
      helpfulCount: 0,
      reportCount: 0,
      replyBody: null,
      repliedBy: null,
      repliedAt: null,
      publishedAt: published ? now : null,
      createdAt: now,
      updatedAt: now,
    })
  }

  static restore(props: ReviewProps): Review {
    return new Review({ ...props, photoKeys: [...props.photoKeys] })
  }
  toProps(): ReviewProps {
    return { ...this.props, photoKeys: [...this.props.photoKeys] }
  }
  get id(): string {
    return this.props.id
  }
  get userId(): string {
    return this.props.userId
  }
  get status(): ReviewProps['status'] {
    return this.props.status
  }
  get photoKeys(): string[] {
    return [...this.props.photoKeys]
  }

  update(patch: ReviewPatch, autoPublish: boolean, now: Date): void {
    const rating = patch.rating ?? this.props.rating
    const photoKeys = patch.photoKeys ?? this.props.photoKeys
    assertValid(rating, photoKeys)
    this.props.rating = rating
    this.props.photoKeys = [...photoKeys]
    if (patch.title !== undefined) this.props.title = patch.title
    if (patch.body !== undefined) this.props.body = patch.body
    const published = shouldAutoPublish(rating, photoKeys.length, autoPublish)
    this.props.status = published ? 'published' : 'pending'
    this.props.publishedAt = published ? (this.props.publishedAt ?? now) : this.props.publishedAt
    this.props.moderationNote = null
    this.props.moderatedBy = null
    this.props.moderatedAt = null
    this.props.updatedAt = now
  }

  approve(actorId: string, now: Date): void {
    if (this.props.status === 'published') throw new InvalidReviewTransitionError()
    this.props.status = 'published'
    this.props.publishedAt ??= now
    this.props.moderationNote = null
    this.props.moderatedBy = actorId
    this.props.moderatedAt = now
    this.props.updatedAt = now
  }
  reject(actorId: string, reason: string, now: Date): void {
    if (this.props.status === 'rejected') throw new InvalidReviewTransitionError()
    this.props.status = 'rejected'
    this.props.moderationNote = reason
    this.props.moderatedBy = actorId
    this.props.moderatedAt = now
    this.props.updatedAt = now
  }
  reply(body: string, actorId: string, now: Date): void {
    if (this.props.status !== 'published') throw new InvalidReviewTransitionError()
    this.props.replyBody = body
    this.props.repliedBy = actorId
    this.props.repliedAt = now
    this.props.updatedAt = now
  }
  removeReply(now: Date): void {
    this.props.replyBody = null
    this.props.repliedBy = null
    this.props.repliedAt = null
    this.props.updatedAt = now
  }
}
