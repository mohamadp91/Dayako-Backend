import {
  type IPostRepository,
  PostNotFoundError,
  type PostStatus,
  type PostView,
} from '../../../domain'
import type { IChangePostStatus } from '../../interfaces'
export default class ChangePostStatusUseCase implements IChangePostStatus {
  constructor(private readonly posts: IPostRepository) {}
  async execute(id: string, status: PostStatus): Promise<PostView> {
    const post = await this.posts.findById(id)
    if (!post) throw new PostNotFoundError()
    const now = new Date()
    if (status === 'published') post.publish(now)
    else post.unpublish(now)
    await this.posts.save(post)
    const view = await this.posts.getView({ id }, { publicOnly: false })
    if (!view) throw new PostNotFoundError()
    return view
  }
}
