import type { Review } from '../entities'
import type {
  AdminReviewFilter,
  Paged,
  PublicReviewQuery,
  RatingSummary,
  ReviewProps,
  VoteResult,
} from '../value-objects'

type Paging = { page: number; pageSize: number }
export interface IReviewRepository {
  create(review: Review): Promise<'created' | 'duplicate'>
  save(review: Review): Promise<void>
  findById(id: string): Promise<Review | null>
  findByOrderItemId(orderItemId: string): Promise<Review | null>
  delete(id: string): Promise<boolean>
  listPublished(
    productId: string,
    query: PublicReviewQuery,
    paging: Paging,
  ): Promise<Paged<ReviewProps>>
  summary(productId: string): Promise<RatingSummary>
  listByUser(userId: string, paging: Paging): Promise<Paged<ReviewProps>>
  listAdmin(filter: AdminReviewFilter, paging: Paging): Promise<Paged<ReviewProps>>
  reviewedItemIds(userId: string, orderItemIds: string[]): Promise<Set<string>>
  addVote(reviewId: string, userId: string): Promise<VoteResult>
  removeVote(reviewId: string, userId: string): Promise<boolean>
  addReport(reviewId: string, userId: string, reason: string): Promise<VoteResult>
  dismissReports(reviewId: string): Promise<void>
  queueCounts(): Promise<{ pending: number; reported: number }>
}
