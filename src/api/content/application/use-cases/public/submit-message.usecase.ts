import { ContactMessage, type IMessageRepository } from '../../../domain'
import type { ISubmitMessage, SubmitMessageCommand } from '../../interfaces'
export default class SubmitMessageUseCase implements ISubmitMessage {
  constructor(private readonly messages: IMessageRepository) {}
  async execute(command: SubmitMessageCommand): Promise<void> {
    await this.messages.save(ContactMessage.create(command))
  }
}
