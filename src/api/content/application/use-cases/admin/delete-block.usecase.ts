import type { IFileStorage } from '@common/storage'

import { BlockNotFoundError, type IBlockRepository } from '../../../domain'
import { dropImage } from '../../content-images'
import type { IDeleteBlock } from '../../interfaces'
export default class DeleteBlockUseCase implements IDeleteBlock {
  constructor(
    private readonly blocks: IBlockRepository,
    private readonly storage: IFileStorage,
  ) {}
  async execute(id: string): Promise<void> {
    const block = await this.blocks.findById(id)
    if (!block) throw new BlockNotFoundError()
    if ((await this.blocks.delete(id)) && block.imageKey)
      await dropImage(this.storage, block.imageKey)
  }
}
