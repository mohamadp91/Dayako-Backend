import type { BlockKind, BlockProps, IBlockRepository } from '../../../domain'
import type { IListPublicBlocks } from '../../interfaces'
export default class ListPublicBlocksUseCase implements IListPublicBlocks {
  constructor(private readonly blocks: IBlockRepository) {}
  async execute(kinds: BlockKind[]): Promise<BlockProps[]> {
    return (await this.blocks.listLive(kinds, new Date())).map((block) => block.toProps())
  }
}
