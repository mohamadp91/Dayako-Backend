import {
  type IMessageRepository,
  MessageNotFoundError,
  type MessageProps,
  type MessageStatus,
} from '../../../domain'
import type { IUpdateMessage } from '../../interfaces'
export default class UpdateMessageUseCase implements IUpdateMessage {
  constructor(private readonly messages: IMessageRepository) {}
  async execute(
    id: string,
    change: { status?: MessageStatus; adminNote?: string | null },
    actorId: string,
  ): Promise<MessageProps> {
    const message = await this.messages.findById(id)
    if (!message) throw new MessageNotFoundError()
    message.handle(change, actorId, new Date())
    await this.messages.save(message)
    return message.toProps()
  }
}
