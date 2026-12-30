import type { IFileStorage } from '@common/storage'

import {
  type IBlockRepository,
  InvalidContentImageError,
  type IPostCategoryRepository,
  type IPostRepository,
  Post,
  PostCategoryNotFoundError,
  type PostInput,
  PostNotFoundError,
  type PostView,
} from '../../../domain'
import { verifyContentImage } from '../../content-images'
import type { ICreatePost } from '../../interfaces'
import type { IContentSettings } from '../../ports'
export default class CreatePostUseCase implements ICreatePost {
  constructor(
    private readonly posts: IPostRepository,
    private readonly categories: IPostCategoryRepository,
    private readonly blocks: IBlockRepository,
    private readonly storage: IFileStorage,
    private readonly settings: IContentSettings,
  ) {}
  async execute(command: PostInput): Promise<PostView> {
    const post = Post.create(command)
    if (command.categoryId && !(await this.categories.findById(command.categoryId)))
      throw new PostCategoryNotFoundError()
    if (command.coverImageKey) {
      const used =
        (await this.posts.imageKeyInUse(command.coverImageKey)) ||
        (await this.blocks.imageKeyInUse(command.coverImageKey))
      if (used) throw new InvalidContentImageError()
      await verifyContentImage(this.storage, this.settings, command.coverImageKey)
    }
    await this.posts.save(post)
    const view = await this.posts.getView({ id: post.id }, { publicOnly: false })
    if (!view) throw new PostNotFoundError()
    return view
  }
}
