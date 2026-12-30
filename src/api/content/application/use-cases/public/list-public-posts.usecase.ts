import type {
  IPostCategoryRepository,
  IPostRepository,
  Paged,
  PostFilter,
  PostView,
} from '../../../domain'
import type { IListPublicPosts } from '../../interfaces'
export default class ListPublicPostsUseCase implements IListPublicPosts {
  constructor(
    private readonly posts: IPostRepository,
    private readonly categories: IPostCategoryRepository,
  ) {}
  async execute(
    query: { categorySlug?: string },
    paging: { page: number; pageSize: number },
  ): Promise<Paged<PostView>> {
    const filter: PostFilter = { publicOnly: true }
    if (query.categorySlug) {
      const category = await this.categories.findBySlug(query.categorySlug)
      if (!category?.isActive) return { items: [], total: 0, ...paging }
      filter.categoryId = category.id
    }
    return this.posts.list(filter, paging)
  }
}
