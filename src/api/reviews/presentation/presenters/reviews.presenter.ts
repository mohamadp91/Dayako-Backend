import type { MyReview } from '../../application'
import type { DeliveredItem, RatingSummary, ReviewProps } from '../../domain'

type ImageUrl = (key: string) => string
const iso = (date: Date | null): string | null => (date ? date.toISOString() : null)
const reply = (review: ReviewProps) =>
  review.replyBody && review.repliedAt
    ? { body: review.replyBody, at: review.repliedAt.toISOString() }
    : null

export class ReviewsPresenter {
  static summary(summary: RatingSummary) {
    return { ...summary }
  }
  static publicReview(review: ReviewProps, imageUrl: ImageUrl) {
    return {
      id: review.id,
      rating: review.rating,
      title: review.title,
      body: review.body,
      photos: review.photoKeys.map(imageUrl),
      authorName: review.authorName,
      verifiedBuyer: true,
      helpfulCount: review.helpfulCount,
      createdAt: iso(review.publishedAt ?? review.createdAt),
      reply: reply(review),
    }
  }
  static myReview(entry: MyReview, imageUrl: ImageUrl) {
    const { review, product } = entry
    return {
      id: review.id,
      orderItemId: review.orderItemId,
      productId: review.productId,
      productName: review.productName,
      product: product
        ? { slug: product.slug, imageUrl: product.imageKey ? imageUrl(product.imageKey) : null }
        : null,
      rating: review.rating,
      title: review.title,
      body: review.body,
      photos: review.photoKeys.map(imageUrl),
      status: review.status,
      moderationNote: review.status === 'rejected' ? review.moderationNote : null,
      helpfulCount: review.helpfulCount,
      createdAt: review.createdAt.toISOString(),
      publishedAt: iso(review.publishedAt),
      reply: reply(review),
    }
  }
  static reviewable(item: DeliveredItem, imageUrl: ImageUrl) {
    return {
      orderItemId: item.orderItemId,
      orderId: item.orderId,
      orderCode: item.code,
      productId: item.productId,
      name: item.name,
      imageUrl: item.imageKey ? imageUrl(item.imageKey) : null,
      deliveredAt: item.deliveredAt.toISOString(),
    }
  }
  static adminReview(review: ReviewProps, imageUrl: ImageUrl) {
    return {
      id: review.id,
      productId: review.productId,
      productName: review.productName,
      orderId: review.orderId,
      userId: review.userId,
      authorName: review.authorName,
      rating: review.rating,
      title: review.title,
      body: review.body,
      photos: review.photoKeys.map(imageUrl),
      status: review.status,
      moderationNote: review.moderationNote,
      moderatedBy: review.moderatedBy,
      moderatedAt: iso(review.moderatedAt),
      helpfulCount: review.helpfulCount,
      reportCount: review.reportCount,
      reply: reply(review),
      repliedBy: review.repliedBy,
      createdAt: review.createdAt.toISOString(),
      publishedAt: iso(review.publishedAt),
    }
  }
}
