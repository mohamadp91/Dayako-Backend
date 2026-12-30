export const POST_STATUSES = ['draft', 'published'] as const
export type PostStatus = (typeof POST_STATUSES)[number]

export interface PostCategoryProps {
  id: string
  slug: string
  name: string
  position: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
export interface PostProps {
  id: string
  slug: string
  title: string
  excerpt: string | null
  body: string
  metaDescription: string | null
  coverImageKey: string | null
  categoryId: string | null
  status: PostStatus
  publishedAt: Date | null
  authorId: string
  createdAt: Date
  updatedAt: Date
}
export interface PostView {
  post: PostProps
  category: { id: string; slug: string; name: string } | null
}
export interface PostFilter {
  status?: PostStatus
  categoryId?: string
  q?: string
  publicOnly?: boolean
}
const WORDS_PER_MINUTE = 200
const EXCERPT_LENGTH = 160
export function readingMinutes(body: string): number {
  return Math.max(1, Math.ceil(body.split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE))
}
export function excerptOf(post: Pick<PostProps, 'excerpt' | 'body'>): string {
  if (post.excerpt?.trim()) return post.excerpt
  const flat = post.body.replace(/\s+/g, ' ').trim()
  return flat.length <= EXCERPT_LENGTH ? flat : `${flat.slice(0, EXCERPT_LENGTH).trimEnd()}…`
}
