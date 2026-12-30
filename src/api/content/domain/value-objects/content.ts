export const BLOCK_KINDS = ['hero', 'announcement', 'faq'] as const
export type BlockKind = (typeof BLOCK_KINDS)[number]
export const BLOCK_LIMITS: Record<BlockKind, number> = { hero: 10, announcement: 5, faq: 100 }
export const MESSAGE_STATUSES = ['new', 'in_progress', 'resolved'] as const
export type MessageStatus = (typeof MESSAGE_STATUSES)[number]
export const MESSAGE_TOPICS = ['general', 'order', 'return', 'complaint', 'suggestion'] as const
export type MessageTopic = (typeof MESSAGE_TOPICS)[number]

export interface BlockProps {
  id: string
  kind: BlockKind
  title: string | null
  body: string | null
  linkUrl: string | null
  linkLabel: string | null
  imageKey: string | null
  position: number
  isActive: boolean
  startsAt: Date | null
  endsAt: Date | null
  createdAt: Date
  updatedAt: Date
}
export interface PageProps {
  id: string
  slug: string
  title: string
  body: string
  metaDescription: string | null
  isPublished: boolean
  createdAt: Date
  updatedAt: Date
}
export interface MessageProps {
  id: string
  name: string
  mobile: string | null
  email: string | null
  topic: MessageTopic
  orderCode: string | null
  message: string
  status: MessageStatus
  adminNote: string | null
  handledBy: string | null
  handledAt: Date | null
  createdAt: Date
  updatedAt: Date
}
export interface MessageFilter {
  status?: MessageStatus
  topic?: MessageTopic
  q?: string
}
export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export const isSafeLink = (url: string): boolean =>
  url.length <= 300 && (/^\/(?![/\\])\S*$/.test(url) || /^https:\/\/[^\s/]\S*$/.test(url))

export const isLive = (
  block: Pick<BlockProps, 'isActive' | 'startsAt' | 'endsAt'>,
  now: Date,
): boolean =>
  block.isActive &&
  (block.startsAt === null || block.startsAt <= now) &&
  (block.endsAt === null || block.endsAt > now)
