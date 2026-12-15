import type { ISmsSender } from './sms-sender.interface'

export class MemorySmsSender implements ISmsSender {
  private readonly sent: Array<{ to: string; text: string }> = []

  async send(to: string, text: string): Promise<void> {
    this.sent.push({ to, text })
  }

  lastFor(to: string): string | undefined {
    return this.sent.filter((message) => message.to === to).at(-1)?.text
  }
}
