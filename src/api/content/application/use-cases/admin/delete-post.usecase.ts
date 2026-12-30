import type { IFileStorage } from '@common/storage'

import { type IPostRepository, PostNotFoundError } from '../../../domain'
import { dropImage } from '../../content-images'
import type { IDeletePost } from '../../interfaces'
export default class DeletePostUseCase implements IDeletePost {
  constructor(
    private readonly posts: IPostRepository,
    private readonly storage: IFileStorage,
  ) {}
  async execute(id: string): Promise<void> {
    const post = await this.posts.findById(id)
    if (!post) throw new PostNotFoundError()
    if ((await this.posts.delete(id)) && post.coverImageKey)
      await dropImage(this.storage, post.coverImageKey)
  }
}
