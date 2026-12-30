export const REQUEST_STATUSES = [
  'open',
  'in_progress',
  'fulfilled',
  'declined',
  'cancelled',
] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

/** What the team can set. "Cancelled" is the customer's own choice, so the team cannot set it. */
export const STAFF_STATUSES = ['open', 'in_progress', 'fulfilled', 'declined'] as const
export type StaffStatus = (typeof STAFF_STATUSES)[number]

const CLOSED: readonly RequestStatus[] = ['fulfilled', 'declined', 'cancelled']
export const isClosed = (status: RequestStatus): boolean => CLOSED.includes(status)

/** A customer can ask for ten things at the same time: more is a sign of misuse. */
export const MAX_OPEN_REQUESTS = 10
export const MAX_REPLIES = 100

export const requestCode = (number: number): string => `RQ-${number}`

export type ReplyAuthor = 'customer' | 'staff'

export interface PartRequestProps {
  id: string
  /** Assigned by the database; 0 until the request is saved. */
  number: number
  userId: string
  /** What is needed, in the customer's words. */
  title: string
  description: string
  partNumber: string | null
  /** Free text, for example "پراید ۱۱۱ مدل ۱۳۹۰". */
  vehicle: string | null
  quantity: number
  status: RequestStatus
  /** The customer wrote last (or has not been answered yet): the team's queue is built from this. */
  awaitingStaff: boolean
  /** The draft product made from this request, if any. */
  productId: string | null
  lastActivityAt: Date
  createdAt: Date
  updatedAt: Date
}

export interface ReplyProps {
  id: string
  requestId: string
  authorId: string
  authorRole: ReplyAuthor
  body: string
  /** A note for the team only: the customer never sees it. */
  internal: boolean
  createdAt: Date
}

export interface RequestSummary {
  id: string
  number: number
  title: string
  status: RequestStatus
  awaitingStaff: boolean
  replyCount: number
  productId: string | null
  lastActivityAt: Date
  createdAt: Date
}

export interface RequestView {
  request: PartRequestProps
  replies: ReplyProps[]
}

export interface RequestFilter {
  status?: RequestStatus
  awaitingStaff?: boolean
  /** Part of the title, or the number of the request (RQ-1001 or 1001). */
  q?: string
}

export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

/** What the team fills in to turn a request into a product. An editor finishes it in the catalog. */
export interface ProductDraft {
  slug: string
  sku: string
  name: string
  categoryId: string
  price: number
  description?: string | null
  partNumber?: string | null
  brandId?: string | null
}

export interface ProductRef {
  id: string
  slug: string
}
