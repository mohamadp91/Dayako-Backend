import type { IFileStorage } from '@common/storage'

import {
  BlockNotFoundError,
  type BlockPatch,
  type BlockProps,
  type IBlockRepository,
  InvalidContentImageError,
  type IPostRepository,
} from '../../../domain'
import { dropImage, verifyContentImage } from '../../content-images'
import type { IUpdateBlock } from '../../interfaces'
import type { IContentSettings } from '../../ports'
export default class UpdateBlockUseCase implements IUpdateBlock {
  constructor(
    private readonly blocks: IBlockRepository,
    private readonly posts: IPostRepository,
    private readonly storage: IFileStorage,
    private readonly settings: IContentSettings,
  ) {}
  async execute(id: string, patch: BlockPatch): Promise<BlockProps> {
    const block = await this.blocks.findById(id)
    if (!block) throw new BlockNotFoundError()
    const before = block.imageKey
    block.update(patch, new Date())
    const after = block.imageKey
    if (after && after !== before) {
      if ((await this.blocks.imageKeyInUse(after, id)) || (await this.posts.imageKeyInUse(after)))
        throw new InvalidContentImageError()
      await verifyContentImage(this.storage, this.settings, after)
    }
    await this.blocks.save(block)
    if (before && before !== after) await dropImage(this.storage, before)
    return block.toProps()
  }
}
