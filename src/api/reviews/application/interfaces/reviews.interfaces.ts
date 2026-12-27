import type { PresignedUpload } from '@common/storage'

import type {
  AdminReviewFilter,
  DeliveredItem,
  Paged,
  ProductBrief,
  PublicReviewQuery,
  RatingSummary,
  ReviewProps,
} from '../../domain'

type Paging = { page: number; pageSize: number }
export interface IListProductReviews {
  execute(
    slug: string,
    query: PublicReviewQuery,
    paging: Paging,
  ): Promise<{ summary: RatingSummary; page: Paged<ReviewProps> }>
}
export interface IListReviewableItems {
  execute(userId: string): Promise<DeliveredItem[]>
}
export interface SubmitReviewCommand {
  orderItemId: string
  rating: number
  title?: string | null
  body?: string | null
  photoKeys?: string[]
}
export interface ISubmitReview {
  execute(userId: string, command: SubmitReviewCommand): Promise<ReviewProps>
}
export interface MyReview {
  review: ReviewProps
  product: ProductBrief | null
}
export interface IListMyReviews {
  execute(userId: string, paging: Paging): Promise<Paged<MyReview>>
}
export interface IUpdateMyReview {
  execute(
    userId: string,
    id: string,
    patch: { rating?: number; title?: string | null; body?: string | null; photoKeys?: string[] },
  ): Promise<ReviewProps>
}
export interface IDeleteMyReview {
  execute(userId: string, id: string): Promise<void>
}
export interface IPresignReviewPhoto {
  execute(
    userId: string,
    command: { contentType: string; sizeBytes: number },
  ): Promise<PresignedUpload & { key: string }>
}
export interface IAddHelpfulVote {
  execute(userId: string, reviewId: string): Promise<void>
}
export interface IRemoveHelpfulVote {
  execute(userId: string, reviewId: string): Promise<void>
}
export interface IReportReview {
  execute(userId: string, reviewId: string, reason: string): Promise<void>
}
export interface IListAdminReviews {
  execute(filter: AdminReviewFilter, paging: Paging): Promise<Paged<ReviewProps>>
}
export interface IGetAdminReview {
  execute(id: string): Promise<ReviewProps>
}
export interface IApproveReview {
  execute(id: string, actorId: string): Promise<ReviewProps>
}
export interface IRejectReview {
  execute(id: string, actorId: string, reason: string): Promise<ReviewProps>
}
export interface IDismissReports {
  execute(id: string): Promise<ReviewProps>
}
export interface IReplyToReview {
  execute(id: string, actorId: string, body: string): Promise<ReviewProps>
}
export interface IRemoveReply {
  execute(id: string): Promise<ReviewProps>
}
export interface IDeleteReview {
  execute(id: string): Promise<void>
}
