import { type IMessageRepository, MessageNotFoundError } from '../../../domain'
import type { IDeleteMessage } from '../../interfaces'
export default class DeleteMessageUseCase implements IDeleteMessage {
  constructor(private readonly messages: IMessageRepository) {}
  async execute(id: string): Promise<void> {
    if (!(await this.messages.delete(id))) throw new MessageNotFoundError()
  }
}
