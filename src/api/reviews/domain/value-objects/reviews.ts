export const REVIEW_STATUSES = ['pending', 'published', 'rejected'] as const
export type ReviewStatus = (typeof REVIEW_STATUSES)[number]
export const REVIEW_SORTS = ['newest', 'helpful'] as const
export type ReviewSort = (typeof REVIEW_SORTS)[number]
export const MAX_REVIEW_PHOTOS = 3
export const MIN_AUTO_PUBLISH_RATING = 4

export interface ReviewProps {
  id: string
  productId: string
  orderItemId: string
  orderId: string
  userId: string
  productName: string
  authorName: string | null
  rating: number
  title: string | null
  body: string | null
  photoKeys: string[]
  status: ReviewStatus
  moderationNote: string | null
  moderatedBy: string | null
  moderatedAt: Date | null
  helpfulCount: number
  reportCount: number
  replyBody: string | null
  repliedBy: string | null
  repliedAt: Date | null
  publishedAt: Date | null
  createdAt: Date
  updatedAt: Date
}
export interface RatingSummary {
  average: number
  count: number
  distribution: { 1: number; 2: number; 3: number; 4: number; 5: number }
}
export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
export interface PublicReviewQuery {
  rating?: number
  sort: ReviewSort
}
export interface AdminReviewFilter {
  status?: ReviewStatus
  reported?: boolean
  productId?: string
}
export interface DeliveredItem {
  orderItemId: string
  orderId: string
  orderNumber: number
  code: string
  productId: string
  name: string
  imageKey: string | null
  deliveredAt: Date
}
export interface ProductRef {
  id: string
  slug: string
  name: string
}
export interface ProductBrief extends ProductRef {
  imageKey: string | null
}
export type VoteResult = 'added' | 'exists'

export const shouldAutoPublish = (
  rating: number,
  photoCount: number,
  autoPublish: boolean,
): boolean => autoPublish && rating >= MIN_AUTO_PUBLISH_RATING && photoCount === 0

export function maskName(firstName: string | null, lastName: string | null): string | null {
  const first = firstName?.trim()
  const last = lastName?.trim()
  if (first && last) return `${first} ${Array.from(last)[0]}.`
  return first || (last ? `${Array.from(last)[0]}.` : null)
}

export function summarizeRatings(rows: { rating: number; n: number }[]): RatingSummary {
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  let count = 0
  let sum = 0
  for (const row of rows) {
    if (row.rating < 1 || row.rating > 5) continue
    distribution[row.rating as 1 | 2 | 3 | 4 | 5] += row.n
    count += row.n
    sum += row.rating * row.n
  }
  return { average: count === 0 ? 0 : Math.round((sum / count) * 10) / 10, count, distribution }
}
