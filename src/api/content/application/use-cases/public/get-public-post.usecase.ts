import { type IPostRepository, PostNotFoundError, type PostView } from '../../../domain'
import type { IGetPublicPost } from '../../interfaces'
export default class GetPublicPostUseCase implements IGetPublicPost {
  constructor(private readonly posts: IPostRepository) {}
  async execute(slug: string): Promise<PostView> {
    const view = await this.posts.getView({ slug }, { publicOnly: true })
    if (!view) throw new PostNotFoundError()
    return view
  }
}
