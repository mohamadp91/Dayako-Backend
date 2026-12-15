import type { ILogger } from '@common/logger'

import type { ISmsSender } from './sms-sender.interface'

export class LogSmsSender implements ISmsSender {
  constructor(private readonly logger: ILogger) {}

  async send(to: string, text: string): Promise<void> {
    this.logger.info('SMS sent (development driver)', {
      module: 'LogSmsSender',
      operation: 'send',
      event: 'sms.sent',
      data: { to: `${to.slice(0, 4)}***${to.slice(-4)}`, text },
    })
  }
}
