import type { DeliveredItem, ProductBrief, ProductRef } from '../../domain'

export interface IDeliveredItems {
  find(userId: string, orderItemId: string): Promise<DeliveredItem | null>
  list(userId: string, limit: number): Promise<DeliveredItem[]>
}
export interface IProductDirectory {
  findPublicBySlug(slug: string): Promise<ProductRef | null>
  lookup(ids: string[]): Promise<ProductBrief[]>
}
export interface IUserNames {
  find(userId: string): Promise<{ firstName: string | null; lastName: string | null } | null>
}
export interface IReviewsSettings {
  autoPublish(): boolean
  maxPhotoBytes(): number
  uploadUrlTtlSeconds(): number
}
