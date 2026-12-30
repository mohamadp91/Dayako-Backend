import type { IMessageRepository } from '../../../domain'
import type { IGetMessageStats } from '../../interfaces'
export default class GetMessageStatsUseCase implements IGetMessageStats {
  constructor(private readonly messages: IMessageRepository) {}
  async execute(): Promise<{ newMessages: number }> {
    return { newMessages: await this.messages.countNew() }
  }
}
