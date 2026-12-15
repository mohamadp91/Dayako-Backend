import { Inject, Injectable } from '@nestjs/common'

import { SMS_SENDER } from '@common/di'
import type { ISmsSender } from '@common/sender'

import type { IOtpSender, ISessionSettings } from '../../application'
import { SmsUnavailableError } from '../../domain'
import { SESSION_SETTINGS } from '../di'

@Injectable()
export class SmsOtpSender implements IOtpSender {
  constructor(
    @Inject(SMS_SENDER) private readonly sms: ISmsSender,
    @Inject(SESSION_SETTINGS) private readonly settings: ISessionSettings,
  ) {}

  async send(mobile: string, code: string): Promise<void> {
    try {
      await this.sms.send(mobile, this.settings.get().otpSmsTemplate.replace('{code}', code))
    } catch (error) {
      throw new SmsUnavailableError(error)
    }
  }
}
