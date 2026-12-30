import type { IFileStorage } from '@common/storage'

import {
  BLOCK_LIMITS,
  type BlockInput,
  type BlockProps,
  ContentBlock,
  ContentLimitError,
  type IBlockRepository,
  InvalidContentImageError,
  type IPostRepository,
} from '../../../domain'
import { verifyContentImage } from '../../content-images'
import type { ICreateBlock } from '../../interfaces'
import type { IContentSettings } from '../../ports'
export default class CreateBlockUseCase implements ICreateBlock {
  constructor(
    private readonly blocks: IBlockRepository,
    private readonly posts: IPostRepository,
    private readonly storage: IFileStorage,
    private readonly settings: IContentSettings,
  ) {}
  async execute(command: BlockInput): Promise<BlockProps> {
    if ((await this.blocks.countByKind(command.kind)) >= BLOCK_LIMITS[command.kind])
      throw new ContentLimitError()
    const block = ContentBlock.create(command)
    if (command.imageKey) {
      if (
        (await this.blocks.imageKeyInUse(command.imageKey)) ||
        (await this.posts.imageKeyInUse(command.imageKey))
      )
        throw new InvalidContentImageError()
      await verifyContentImage(this.storage, this.settings, command.imageKey)
    }
    await this.blocks.save(block)
    return block.toProps()
  }
}
