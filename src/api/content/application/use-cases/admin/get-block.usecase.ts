import { BlockNotFoundError, type BlockProps, type IBlockRepository } from '../../../domain'
import type { IGetBlock } from '../../interfaces'
export default class GetBlockUseCase implements IGetBlock {
  constructor(private readonly blocks: IBlockRepository) {}
  async execute(id: string): Promise<BlockProps> {
    const block = await this.blocks.findById(id)
    if (!block) throw new BlockNotFoundError()
    return block.toProps()
  }
}
