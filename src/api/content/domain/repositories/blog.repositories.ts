import type { Post, PostCategory } from '../entities'
import type { Paged, PostFilter, PostView } from '../value-objects'
export interface IPostCategoryRepository {
  save(category: PostCategory): Promise<void>
  findById(id: string): Promise<PostCategory | null>
  findBySlug(slug: string): Promise<PostCategory | null>
  list(filter: { activeOnly: boolean }): Promise<PostCategory[]>
  delete(id: string): Promise<boolean>
}
export interface IPostRepository {
  save(post: Post): Promise<void>
  findById(id: string): Promise<Post | null>
  delete(id: string): Promise<boolean>
  getView(
    key: { id: string } | { slug: string },
    options: { publicOnly: boolean },
  ): Promise<PostView | null>
  list(filter: PostFilter, paging: { page: number; pageSize: number }): Promise<Paged<PostView>>
  imageKeyInUse(key: string, exceptId?: string): Promise<boolean>
}
