import { type IMessageRepository, MessageNotFoundError, type MessageProps } from '../../../domain'
import type { IGetMessage } from '../../interfaces'
export default class GetMessageUseCase implements IGetMessage {
  constructor(private readonly messages: IMessageRepository) {}
  async execute(id: string): Promise<MessageProps> {
    const message = await this.messages.findById(id)
    if (!message) throw new MessageNotFoundError()
    return message.toProps()
  }
}
