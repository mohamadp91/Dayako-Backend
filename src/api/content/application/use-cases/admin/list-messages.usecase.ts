import type { IMessageRepository, MessageFilter, MessageProps, Paged } from '../../../domain'
import type { IListMessages } from '../../interfaces'
export default class ListMessagesUseCase implements IListMessages {
  constructor(private readonly messages: IMessageRepository) {}
  async execute(
    filter: MessageFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<MessageProps>> {
    const result = await this.messages.list(filter, paging)
    return { ...result, items: result.items.map((item) => item.toProps()) }
  }
}
