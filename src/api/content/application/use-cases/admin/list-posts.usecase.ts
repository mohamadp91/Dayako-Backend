import type { IPostRepository, Paged, PostFilter, PostView } from '../../../domain'
import type { IListPosts } from '../../interfaces'
export default class ListPostsUseCase implements IListPosts {
  constructor(private readonly posts: IPostRepository) {}
  execute(
    filter: Omit<PostFilter, 'publicOnly'>,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<PostView>> {
    return this.posts.list(filter, paging)
  }
}
