import type { ContactMessage, ContentBlock, ContentPage } from '../entities'
import type { BlockKind, MessageFilter, Paged, PageProps } from '../value-objects'

export interface IBlockRepository {
  save(block: ContentBlock): Promise<void>
  findById(id: string): Promise<ContentBlock | null>
  delete(id: string): Promise<boolean>
  listAll(kind?: BlockKind): Promise<ContentBlock[]>
  listLive(kinds: BlockKind[], now: Date): Promise<ContentBlock[]>
  countByKind(kind: BlockKind): Promise<number>
  imageKeyInUse(key: string, exceptId?: string): Promise<boolean>
}
export interface IPageRepository {
  save(page: ContentPage): Promise<void>
  findById(id: string): Promise<ContentPage | null>
  findBySlug(slug: string): Promise<ContentPage | null>
  delete(id: string): Promise<boolean>
  listAll(): Promise<ContentPage[]>
  listPublished(): Promise<Pick<PageProps, 'slug' | 'title'>[]>
}
export interface IMessageRepository {
  save(message: ContactMessage): Promise<void>
  findById(id: string): Promise<ContactMessage | null>
  delete(id: string): Promise<boolean>
  list(
    filter: MessageFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<ContactMessage>>
  countNew(): Promise<number>
}
