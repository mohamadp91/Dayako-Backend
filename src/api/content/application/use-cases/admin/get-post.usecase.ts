import { type IPostRepository, PostNotFoundError, type PostView } from '../../../domain'
import type { IGetPost } from '../../interfaces'
export default class GetPostUseCase implements IGetPost {
  constructor(private readonly posts: IPostRepository) {}
  async execute(id: string): Promise<PostView> {
    const view = await this.posts.getView({ id }, { publicOnly: false })
    if (!view) throw new PostNotFoundError()
    return view
  }
}
