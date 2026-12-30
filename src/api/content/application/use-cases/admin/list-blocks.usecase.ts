import type { BlockKind, BlockProps, IBlockRepository } from '../../../domain'
import type { IListBlocks } from '../../interfaces'
export default class ListBlocksUseCase implements IListBlocks {
  constructor(private readonly blocks: IBlockRepository) {}
  async execute(kind?: BlockKind): Promise<BlockProps[]> {
    return (await this.blocks.listAll(kind)).map((block) => block.toProps())
  }
}
