import type { IFileStorage } from '@common/storage'

import {
  type IBlockRepository,
  InvalidContentImageError,
  type IPostCategoryRepository,
  type IPostRepository,
  PostCategoryNotFoundError,
  PostNotFoundError,
  type PostPatch,
  type PostView,
} from '../../../domain'
import { dropImage, verifyContentImage } from '../../content-images'
import type { IUpdatePost } from '../../interfaces'
import type { IContentSettings } from '../../ports'
export default class UpdatePostUseCase implements IUpdatePost {
  constructor(
    private readonly posts: IPostRepository,
    private readonly categories: IPostCategoryRepository,
    private readonly blocks: IBlockRepository,
    private readonly storage: IFileStorage,
    private readonly settings: IContentSettings,
  ) {}
  async execute(id: string, patch: PostPatch): Promise<PostView> {
    const post = await this.posts.findById(id)
    if (!post) throw new PostNotFoundError()
    const before = post.coverImageKey
    post.update(patch, new Date())
    if (patch.categoryId && !(await this.categories.findById(patch.categoryId)))
      throw new PostCategoryNotFoundError()
    const after = post.coverImageKey
    if (after && after !== before) {
      const used =
        (await this.posts.imageKeyInUse(after, id)) || (await this.blocks.imageKeyInUse(after))
      if (used) throw new InvalidContentImageError()
      await verifyContentImage(this.storage, this.settings, after)
    }
    await this.posts.save(post)
    if (before && before !== after) await dropImage(this.storage, before)
    const view = await this.posts.getView({ id }, { publicOnly: false })
    if (!view) throw new PostNotFoundError()
    return view
  }
}
